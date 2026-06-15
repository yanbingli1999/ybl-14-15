import {
  CandyMemoryTicket,
  TicketStep,
  TicketReward,
  CandyType,
  TicketRewardType,
  BASIC_CANDY_TYPES,
} from '@/types';
import { TICKET_CONFIG, STATIONS } from '@/data/config';

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

function generateReward(): TicketReward {
  const types: TicketRewardType[] = ['extra_moves', 'temporary_seal', 'station_discount'];
  const type = randomChoice(types);
  const range = TICKET_CONFIG.REWARDS[type];
  const value = randomInt(range.min, range.max);

  let description = '';
  switch (type) {
    case 'extra_moves':
      description = `+${value} 额外步数`;
      break;
    case 'temporary_seal':
      description = `临时封签 x${value}`;
      break;
    case 'station_discount':
      description = `车站折扣 ${value}%`;
      break;
  }

  return { type, value, description };
}

export function generateTicket(currentStationId: string): CandyMemoryTicket {
  void currentStationId;
  const steps: TicketStep[] = [];
  const availableStations = STATIONS.map(s => s.id);

  for (let i = 0; i < TICKET_CONFIG.TICKET_LENGTH; i++) {
    const candyType = randomChoice<CandyType>(BASIC_CANDY_TYPES as CandyType[]);
    const stationId = randomChoice<string>(availableStations);
    const hasReward = (i + 1) % TICKET_CONFIG.REWARD_EVERY_STEPS === 0;

    steps.push({
      id: generateId(),
      candyType,
      stationId,
      isLit: false,
      reward: hasReward ? generateReward() : undefined,
    });
  }

  return {
    id: generateId(),
    steps,
    currentStepIndex: 0,
    totalLitCount: 0,
    unlockedRewards: [],
    isComplete: false,
    stationDiscountActive: false,
    temporarySealCount: 0,
  };
}

export interface TicketMatchResult {
  ticket: CandyMemoryTicket;
  litStep: TicketStep | null;
  wasReset: boolean;
  sealConsumed: boolean;
  earnedReward: TicketReward | null;
  extraMoves: number;
  activatedSeal: boolean;
  activatedDiscount: boolean;
}

export function checkAndAdvanceTicket(
  ticket: CandyMemoryTicket,
  candyCounts: Record<CandyType, number>,
  currentStationId: string
): TicketMatchResult {
  if (ticket.isComplete) {
    return {
      ticket,
      litStep: null,
      wasReset: false,
      sealConsumed: false,
      earnedReward: null,
      extraMoves: 0,
      activatedSeal: false,
      activatedDiscount: false,
    };
  }

  const totalCandiesCleared = Object.values(candyCounts).reduce((sum, c) => sum + c, 0);
  if (totalCandiesCleared === 0) {
    return {
      ticket,
      litStep: null,
      wasReset: false,
      sealConsumed: false,
      earnedReward: null,
      extraMoves: 0,
      activatedSeal: false,
      activatedDiscount: false,
    };
  }

  const currentStep = ticket.steps[ticket.currentStepIndex];
  const targetCandyCount = candyCounts[currentStep.candyType] || 0;
  const stationMatches = currentStep.stationId === currentStationId;

  let litStep: TicketStep | null = null;
  let wasReset = false;
  let sealConsumed = false;
  let earnedReward: TicketReward | null = null;
  let extraMoves = 0;
  let activatedSeal = false;
  let activatedDiscount = false;

  if (targetCandyCount > 0 && stationMatches) {
    litStep = { ...currentStep, isLit: true };

    const newSteps = ticket.steps.map((s, idx) =>
      idx === ticket.currentStepIndex ? { ...s, isLit: true } : s
    );
    const newIndex = ticket.currentStepIndex + 1;
    const isComplete = newIndex >= ticket.steps.length;

    const newUnlockedRewards = [...ticket.unlockedRewards];
    let newSealCount = ticket.temporarySealCount || 0;
    let newDiscountActive = ticket.stationDiscountActive;

    if (currentStep.reward) {
      earnedReward = currentStep.reward;
      newUnlockedRewards.push(currentStep.reward);

      switch (currentStep.reward.type) {
        case 'extra_moves':
          extraMoves = currentStep.reward.value;
          break;
        case 'temporary_seal':
          activatedSeal = true;
          newSealCount += currentStep.reward.value;
          break;
        case 'station_discount':
          activatedDiscount = true;
          newDiscountActive = true;
          break;
      }
    }

    const newTicket: CandyMemoryTicket = {
      ...ticket,
      steps: newSteps,
      currentStepIndex: newIndex,
      totalLitCount: ticket.totalLitCount + 1,
      unlockedRewards: newUnlockedRewards,
      isComplete,
      temporarySealCount: newSealCount,
      stationDiscountActive: newDiscountActive,
    };

    return {
      ticket: newTicket,
      litStep,
      wasReset,
      sealConsumed,
      earnedReward,
      extraMoves,
      activatedSeal,
      activatedDiscount,
    };
  }

  wasReset = true;
  let newSealCount = ticket.temporarySealCount || 0;

  if (newSealCount > 0) {
    sealConsumed = true;
    newSealCount -= 1;
    wasReset = false;
  }

  const newTicket: CandyMemoryTicket = {
    ...ticket,
    currentStepIndex: wasReset ? 0 : ticket.currentStepIndex,
    temporarySealCount: newSealCount,
  };

  return {
    ticket: newTicket,
    litStep: null,
    wasReset,
    sealConsumed,
    earnedReward: null,
    extraMoves: 0,
    activatedSeal: false,
    activatedDiscount: false,
  };
}

export function getActiveDiscount(ticket: CandyMemoryTicket | null): number {
  if (!ticket || !ticket.stationDiscountActive) return 0;
  const discountReward = ticket.unlockedRewards.find(r => r.type === 'station_discount');
  return discountReward?.value || 0;
}

export function getSealCount(ticket: CandyMemoryTicket | null): number {
  return ticket?.temporarySealCount || 0;
}
