# Actor Balance System

액터 모델 기반의 은행 계좌 시스템입니다. TypeScript와 XState를 사용하여 구현되었습니다.

## 프로젝트 개요

이 프로젝트는 액터 모델의 핵심 개념을 학습하기 위한 교육용 은행 계좌 시스템입니다. 각 계좌는 독립적인 액터로 동작하며, 메시지 기반 통신을 통해 상호작용합니다.

## 주요 개념

- **독립적인 액터**: 각 계좌는 독립적으로 작동
- **메시지 기반 통신**: 모든 통신은 메시지/이벤트를 통함
- **상태 캡슐화**: 계좌 내부 상태는 메시지로만 변경
- **비동기 처리**: 메시지는 비동기로 처리됨

## 프로젝트 구조

```
src/
├── types.ts              # 메시지 타입 및 인터페이스
├── accountMachine.ts     # 계좌 액터 상태 머신
├── bankSystem.ts         # 액터 시스템 관리
└── index.ts              # 시뮬레이션
```

## 설치 및 실행

### 의존성 설치
```bash
npm install
```

### 개발 실행
```bash
npm run dev
```

### 일반 실행
```bash
npm start
```

### 빌드
```bash
npm run build
```

## 기능

### 지원하는 계좌 작업
- 입금 (DEPOSIT)
- 출금 (WITHDRAW)
- 계좌 이체 (TRANSFER_REQUEST)
- 이체 수신 (RECEIVE_TRANSFER)
- 잔액 조회 (GET_BALANCE)
- 상태 출력 (PRINT_STATUS)

### 상태 관리
XState를 사용하여 각 계좌의 상태를 관리합니다:
- `idle`: 기본 상태
- `checkingWithdrawal`: 출금 검증
- `withdrawalSuccess`: 출금 성공
- `withdrawalFailed`: 출금 실패
- `checkingTransfer`: 송금 검증
- `transferSuccess`: 송금 성공
- `transferFailed`: 송금 실패

## 사용 기술

- **TypeScript**: 타입 안전성과 개발 생산성
- **XState**: 상태 머신 기반 액터 구현
- **Node.js**: 런타임 환경

## 라이센스

MIT