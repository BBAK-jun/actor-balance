import { interpret } from 'xstate';
import { createAccountMachine } from './accountMachine';
import { AccountContext, AccountEvent, AccountInfo } from './types';

/**
 * 은행 액터 시스템
 * 여러 계좌 액터들을 관리하고 메시지 기반 통신을 중재합니다.
 */
export class BankActorSystem {
  private accounts: Map<string, any> = new Map();
  private timeouts: Set<NodeJS.Timeout> = new Set();

  /**
   * 새로운 계좌를 생성합니다.
   * @param accountId 계좌 ID
   * @param initialBalance 초기 잔액 (기본값: 0)
   */
  createAccount(accountId: string, initialBalance: number = 0): void {
    if (this.accounts.has(accountId)) {
      console.log(`⚠️  계좌 ${accountId}는 이미 존재합니다.`);
      return;
    }

    // 계좌 액터 상태 머신 생성
    const accountMachine = createAccountMachine(accountId, initialBalance);

    // 상태 머신 해석기 생성 및 시작
    const accountService = interpret(accountMachine);

    // 상태 변화 모니터링 (디버깅용)
    accountService.onTransition((state) => {
      // console.log(`[${accountId}] 상태 변화: ${state.value}`);
    });

    // 액터 시스템에 등록
    this.accounts.set(accountId, accountService);
    accountService.start();

    console.log(`✅ 계좌 생성: ${accountId} (초기 잔액: ${initialBalance}원)`);
  }

  /**
   * 특정 계좌에 메시지를 전송합니다.
   * @param accountId 대상 계좌 ID
   * @param event 전송할 이벤트
   */
  sendMessage(accountId: string, event: AccountEvent): void {
    const account = this.accounts.get(accountId);

    if (!account) {
      console.log(`❌ 계좌 ${accountId}를 찾을 수 없습니다.`);
      return;
    }

    // 특별한 처리가 필요한 송금 이벤트
    if (event.type === 'TRANSFER_REQUEST') {
      // 송금자 계좌에 송금 요청 전송
      account.send(event);

      // 수신자 계좌에 수신 이벤트 전송
      setTimeout(() => {
        this.sendMessage(event.targetAccountId, {
          type: 'RECEIVE_TRANSFER',
          fromAccountId: accountId,
          amount: event.amount,
        });
      }, 100); // 약간의 지연을 두어 비동기 처리 시뮬레이션
    } else {
      // 일반 이벤트 전송
      account.send(event);
    }
  }

  /**
   * 지연 후 메시지를 전송합니다.
   * @param ms 지연 시간 (밀리초)
   * @param accountId 대상 계좌 ID
   * @param event 전송할 이벤트
   */
  sendMessageAfter(ms: number, accountId: string, event: AccountEvent): void {
    const timeout = setTimeout(() => {
      this.sendMessage(accountId, event);
      this.timeouts.delete(timeout);
    }, ms);

    this.timeouts.add(timeout);
  }

  /**
   * 모든 계좌의 현재 상태를 출력합니다.
   */
  printAllAccounts(): void {
    console.log('\n📊 전체 계좌 현황:');
    console.log('='.repeat(50));

    if (this.accounts.size === 0) {
      console.log('등록된 계좌가 없습니다.');
      return;
    }

    const accountInfos: AccountInfo[] = [];

    for (const [accountId, service] of this.accounts) {
      const context = service.getSnapshot().context;
      const state = service.getSnapshot().value as string;

      accountInfos.push({
        accountId: context.accountId,
        balance: context.balance,
        status: state,
      });
    }

    // 계좌 ID 순으로 정렬
    accountInfos.sort((a, b) => a.accountId.localeCompare(b.accountId));

    accountInfos.forEach((info) => {
      console.log(`📋 ${info.accountId}: ${info.balance}원 (상태: ${info.status})`);
    });

    const totalBalance = accountInfos.reduce((sum, info) => sum + info.balance, 0);
    console.log('-'.repeat(50));
    console.log(`💰 총 자산: ${totalBalance}원`);
    console.log('='.repeat(50));
  }

  /**
   * 특정 계좌의 정보를 반환합니다.
   * @param accountId 계좌 ID
   * @returns 계좌 정보 또는 null
   */
  getAccountInfo(accountId: string): AccountInfo | null {
    const account = this.accounts.get(accountId);

    if (!account) {
      return null;
    }

    const context = account.getSnapshot().context;
    const state = account.getSnapshot().value as string;

    return {
      accountId: context.accountId,
      balance: context.balance,
      status: state,
    };
  }

  /**
   * 시스템을 종료하고 모든 리소스를 정리합니다.
   */
  shutdown(): void {
    console.log('\\n🔄 은행 시스템 종료 중...');

    // 모든 타이머 제거
    for (const timeout of this.timeouts) {
      clearTimeout(timeout);
    }
    this.timeouts.clear();

    // 모든 계좌 액터 종료
    for (const [accountId, service] of this.accounts) {
      service.stop();
      console.log(`📴 계좌 ${accountId} 종료됨`);
    }

    this.accounts.clear();
    console.log('✅ 은행 시스템이 안전하게 종료되었습니다.');
  }

  /**
   * 현재 활성화된 계좌 수를 반환합니다.
   */
  getAccountCount(): number {
    return this.accounts.size;
  }

  /**
   * 시스템 상태를 출력합니다.
   */
  printSystemStatus(): void {
    console.log('\\n🏦 시스템 상태:');
    console.log(`활성 계좌 수: ${this.accounts.size}`);
    console.log(`대기 중인 작업: ${this.timeouts.size}`);
  }
}