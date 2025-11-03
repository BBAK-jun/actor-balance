/**
 * 거래 타입 정의
 */
export type TransactionType = 'DEPOSIT' | 'WITHDRAW' | 'TRANSFER_SENT' | 'TRANSFER_RECEIVED';

/**
 * 거래 내역 인터페이스
 */
export interface Transaction {
  type: TransactionType;
  amount: number;
  timestamp: Date;
  description: string;
}

/**
 * 계좌 이벤트 타입 정의
 * 액터 모델에서 각 계좌가 받을 수 있는 메시지/이벤트 타입들
 */
export type AccountEvent =
  | { type: 'DEPOSIT'; amount: number }
  | { type: 'WITHDRAW'; amount: number }
  | { type: 'TRANSFER_REQUEST'; targetAccountId: string; amount: number }
  | { type: 'RECEIVE_TRANSFER'; fromAccountId: string; amount: number }
  | { type: 'GET_BALANCE' }
  | { type: 'PRINT_STATUS' };

/**
 * 계좌 컨텍스트 인터페이스
 * XState 상태 머신에서 사용할 계좌의 내부 상태
 */
export interface AccountContext {
  accountId: string;
  balance: number;
  transactionHistory: Transaction[];
}

/**
 * 계좌 상태 타입
 * XState 상태 머신에서 사용할 상태들
 */
export type AccountState =
  | 'idle'
  | 'checkingWithdrawal'
  | 'withdrawalSuccess'
  | 'withdrawalFailed'
  | 'checkingTransfer'
  | 'transferSuccess'
  | 'transferFailed';

/**
 * 은행 시스템에서 사용할 계좌 정보 인터페이스
 */
export interface AccountInfo {
  accountId: string;
  balance: number;
  status: string;
}

/**
 * 메시지 전송을 위한 인터페이스
 */
export interface MessageEnvelope {
  targetAccountId: string;
  event: AccountEvent;
  delay?: number; // 지연 시간 (밀리초)
}