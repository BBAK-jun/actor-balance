import { createMachine, assign } from 'xstate';
import { AccountContext, AccountEvent, Transaction } from './types';

/**
 * 거래 내역 생성 헬퍼 함수
 */
const createTransaction = (
  type: Transaction['type'],
  amount: number,
  description: string
): Transaction => ({
  type,
  amount,
  timestamp: new Date(),
  description,
});

/**
 * 계좌 액터의 상태 머신 정의
 * 각 계좌는 독립적인 액터로서 이 상태 머신을 가집니다.
 */
export const createAccountMachine = (accountId: string, initialBalance: number = 0) => {
  return createMachine<AccountContext, AccountEvent>(
    {
      id: `account-${accountId}`,
      initial: 'idle',
      context: {
        accountId,
        balance: initialBalance,
        transactionHistory: [],
      },
      states: {
        idle: {
          on: {
            DEPOSIT: {
              actions: ['handleDeposit'],
            },
            WITHDRAW: [
              {
                target: 'checkingWithdrawal',
                cond: 'hasSufficientBalance',
              },
              {
                target: 'withdrawalFailed',
              },
            ],
            TRANSFER_REQUEST: [
              {
                target: 'checkingTransfer',
                cond: 'hasSufficientBalance',
              },
              {
                target: 'transferFailed',
              },
            ],
            RECEIVE_TRANSFER: {
              actions: ['handleReceiveTransfer'],
            },
            GET_BALANCE: {
              actions: ['printBalance'],
            },
            PRINT_STATUS: {
              actions: ['printStatus'],
            },
          },
        },
        checkingWithdrawal: {
          entry: ['handleWithdraw'],
          always: {
            target: 'withdrawalSuccess',
          },
        },
        withdrawalSuccess: {
          entry: ['printWithdrawSuccess'],
          always: {
            target: 'idle',
          },
        },
        withdrawalFailed: {
          entry: ['printWithdrawError'],
          always: {
            target: 'idle',
          },
        },
        checkingTransfer: {
          entry: ['handleTransferRequest'],
          always: {
            target: 'transferSuccess',
          },
        },
        transferSuccess: {
          entry: ['printTransferSuccess'],
          always: {
            target: 'idle',
          },
        },
        transferFailed: {
          entry: ['printTransferError'],
          always: {
            target: 'idle',
          },
        },
      },
    },
    {
      actions: {
        handleDeposit: assign({
          balance: (context, event) => {
            if (event.type !== 'DEPOSIT') return context.balance;
            console.log(`[${context.accountId}] 입금 처리: ${event.amount}원 (잔액: ${context.balance} -> ${context.balance + event.amount})`);
            return context.balance + event.amount;
          },
          transactionHistory: (context, event) => {
            if (event.type !== 'DEPOSIT') return context.transactionHistory;
            const transaction = createTransaction('DEPOSIT', event.amount, `입금 ${event.amount}원`);
            return [...context.transactionHistory, transaction];
          },
        }),

        handleWithdraw: assign({
          balance: (context, event) => {
            if (event.type !== 'WITHDRAW') return context.balance;
            console.log(`[${context.accountId}] 출금 처리: ${event.amount}원 (잔액: ${context.balance} -> ${context.balance - event.amount})`);
            return context.balance - event.amount;
          },
          transactionHistory: (context, event) => {
            if (event.type !== 'WITHDRAW') return context.transactionHistory;
            const transaction = createTransaction('WITHDRAW', event.amount, `출금 ${event.amount}원`);
            return [...context.transactionHistory, transaction];
          },
        }),

        handleTransferRequest: assign({
          balance: (context, event) => {
            if (event.type !== 'TRANSFER_REQUEST') return context.balance;
            console.log(`[${context.accountId}] 송금 처리: ${event.targetAccountId}에게 ${event.amount}원 (잔액: ${context.balance} -> ${context.balance - event.amount})`);
            return context.balance - event.amount;
          },
          transactionHistory: (context, event) => {
            if (event.type !== 'TRANSFER_REQUEST') return context.transactionHistory;
            const transaction = createTransaction(
              'TRANSFER_SENT',
              event.amount,
              `${event.targetAccountId}에게 송금 ${event.amount}원`
            );
            return [...context.transactionHistory, transaction];
          },
        }),

        handleReceiveTransfer: assign({
          balance: (context, event) => {
            if (event.type !== 'RECEIVE_TRANSFER') return context.balance;
            console.log(`[${context.accountId}] 송금 수신: ${event.fromAccountId}로부터 ${event.amount}원 (잔액: ${context.balance} -> ${context.balance + event.amount})`);
            return context.balance + event.amount;
          },
          transactionHistory: (context, event) => {
            if (event.type !== 'RECEIVE_TRANSFER') return context.transactionHistory;
            const transaction = createTransaction(
              'TRANSFER_RECEIVED',
              event.amount,
              `${event.fromAccountId}로부터 송금 수신 ${event.amount}원`
            );
            return [...context.transactionHistory, transaction];
          },
        }),

        printBalance: (context) => {
          console.log(`[${context.accountId}] 현재 잔액: ${context.balance}원`);
        },

        printStatus: (context) => {
          console.log(`[${context.accountId}] 계좌 상태:`);
          console.log(`  - 잔액: ${context.balance}원`);
          console.log(`  - 거래 내역 수: ${context.transactionHistory.length}건`);
          if (context.transactionHistory.length > 0) {
            console.log(`  - 최근 거래:`);
            const recentTransactions = context.transactionHistory.slice(-3);
            recentTransactions.forEach((tx, index) => {
              console.log(`    ${recentTransactions.length - index}. ${tx.description} (${tx.timestamp.toLocaleString()})`);
            });
          }
        },

        printWithdrawError: (context, event) => {
          if (event.type === 'WITHDRAW') {
            console.log(`❌ [${context.accountId}] 출금 실패: 잔액 부족 (요청: ${event.amount}원, 잔액: ${context.balance}원)`);
          }
        },

        printWithdrawSuccess: (context) => {
          console.log(`✅ [${context.accountId}] 출금 완료`);
        },

        printTransferError: (context, event) => {
          if (event.type === 'TRANSFER_REQUEST') {
            console.log(`❌ [${context.accountId}] 송금 실패: 잔액 부족 (요청: ${event.amount}원, 잔액: ${context.balance}원)`);
          }
        },

        printTransferSuccess: (context) => {
          console.log(`✅ [${context.accountId}] 송금 완료`);
        },
      },

      guards: {
        hasSufficientBalance: (context, event) => {
          const amount = event.type === 'WITHDRAW' ? event.amount :
                        event.type === 'TRANSFER_REQUEST' ? event.amount : 0;
          return context.balance >= amount;
        },
      },
    }
  );
};