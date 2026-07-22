export class SchedulerStrategy {
  constructor(version) {
    if (new.target === SchedulerStrategy) throw new TypeError('SchedulerStrategy es abstracta');
    this.version = version;
  }

  review(_schedule, _rating, _reviewedAt) {
    throw new Error('La estrategia debe implementar review()');
  }
}
