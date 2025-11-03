import { BankActorSystem } from './bankSystem';

/**
 * 비동기 지연 함수
 * @param ms 지연 시간 (밀리초)
 */
const delay = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * 액터 모델 기반 은행 계좌 시스템 시뮬레이션
 */
async function runBankingSimulation(): Promise<void> {
  console.log('🏦 액터 모델 기반 은행 계좌 시스템');
  console.log('='.repeat(60));
  console.log();

  // 은행 시스템 초기화
  const bankSystem = new BankActorSystem();

  try {
    console.log('📋 시뮬레이션 시작');
    console.log('-'.repeat(40));

    // 1. 계좌 생성
    console.log('\\n🔸 1단계: 계좌 생성');
    bankSystem.createAccount('계좌_001', 10000);
    bankSystem.createAccount('계좌_002', 5000);
    await delay(200);

    // 2. 계좌_001에 3,000원 입금
    console.log('\\n🔸 2단계: 입금 처리');
    bankSystem.sendMessage('계좌_001', { type: 'DEPOSIT', amount: 3000 });
    await delay(300);

    // 3. 계좌_001에서 계좌_002로 5,000원 송금
    console.log('\\n🔸 3단계: 계좌 이체');
    bankSystem.sendMessage('계좌_001', {
      type: 'TRANSFER_REQUEST',
      targetAccountId: '계좌_002',
      amount: 5000,
    });
    await delay(500); // 송금은 더 오래 걸리므로 지연 시간을 늘림

    // 4. 계좌_002에서 3,000원 출금
    console.log('\\n🔸 4단계: 출금 처리');
    bankSystem.sendMessage('계좌_002', { type: 'WITHDRAW', amount: 3000 });
    await delay(300);

    // 5. 잔액 조회
    console.log('\\n🔸 5단계: 잔액 조회');
    bankSystem.sendMessage('계좌_001', { type: 'GET_BALANCE' });
    bankSystem.sendMessage('계좌_002', { type: 'GET_BALANCE' });
    await delay(200);

    // 6. 잔액 부족으로 실패하는 출금 시도
    console.log('\\n🔸 6단계: 잔액 부족 출금 시도');
    bankSystem.sendMessage('계좌_001', { type: 'WITHDRAW', amount: 15000 });
    bankSystem.sendMessage('계좌_002', { type: 'WITHDRAW', amount: 10000 });
    await delay(300);

    // 7. 계좌 상태 출력
    console.log('\\n🔸 7단계: 상세한 계좌 상태 확인');
    bankSystem.sendMessage('계좌_001', { type: 'PRINT_STATUS' });
    await delay(100);
    bankSystem.sendMessage('계좌_002', { type: 'PRINT_STATUS' });
    await delay(200);

    // 8. 전체 시스템 상태 출력
    console.log('\\n🔸 8단계: 최종 시스템 상태');
    bankSystem.printAllAccounts();
    bankSystem.printSystemStatus();

    // 추가 시나리오: 지연된 거래
    console.log('\\n🔸 추가 시나리오: 지연된 거래');
    console.log('2초 후 계좌_002에 1,000원 입금 예약...');
    bankSystem.sendMessageAfter(2000, '계좌_002', { type: 'DEPOSIT', amount: 1000 });

    console.log('3초 후 잔액 조회 예약...');
    bankSystem.sendMessageAfter(3000, '계좌_002', { type: 'GET_BALANCE' });

    // 지연된 거래가 완료될 때까지 대기
    await delay(4000);

    console.log('\\n🔸 최종 상태');
    bankSystem.printAllAccounts();

  } catch (error) {
    console.error('❌ 시뮬레이션 중 오류 발생:', error);
  } finally {
    // 정리 작업
    await delay(1000);
    console.log();
    bankSystem.shutdown();
  }
}

/**
 * 액터 모델의 핵심 개념 설명
 */
function printActorModelConcepts(): void {
  console.log('\\n📚 액터 모델 핵심 개념:');
  console.log('='.repeat(60));
  console.log('🎭 독립적인 액터: 각 계좌는 독립적으로 작동하는 액터');
  console.log('📨 메시지 기반 통신: 모든 상호작용은 메시지(이벤트)를 통해 이루어짐');
  console.log('🔒 상태 캡슐화: 계좌의 내부 상태는 메시지로만 변경 가능');
  console.log('⚡ 비동기 처리: 메시지는 비동기적으로 처리됨');
  console.log('🛡️  격리와 복원력: 한 액터의 실패가 다른 액터에 영향을 주지 않음');
  console.log('🔄 상태 머신: XState를 사용하여 각 액터의 상태 전이를 명확히 정의');
  console.log();
}

/**
 * 메인 실행 함수
 */
async function main(): Promise<void> {
  try {
    // 개념 설명 출력
    printActorModelConcepts();

    // 시뮬레이션 실행
    await runBankingSimulation();

    console.log('\\n✅ 시뮬레이션이 성공적으로 완료되었습니다!');
    console.log('\\n💡 이 시뮬레이션을 통해 액터 모델의 핵심 개념들을 확인할 수 있습니다:');
    console.log('   • 각 계좌가 독립적인 액터로 동작');
    console.log('   • 메시지 기반 통신으로 상호작용');
    console.log('   • 상태 캡슐화와 비동기 처리');
    console.log('   • XState를 통한 명확한 상태 관리');

  } catch (error) {
    console.error('❌ 프로그램 실행 중 오류:', error);
    process.exit(1);
  }
}

// 프로그램 시작점
if (require.main === module) {
  main().then(() => {
    console.log('\\n👋 프로그램을 종료합니다.');
    process.exit(0);
  }).catch((error) => {
    console.error('❌ 치명적 오류:', error);
    process.exit(1);
  });
}