export class PlaybackEngine {
  constructor(onChange) {
    this.onChange = onChange;
    this.steps = [];
    this.index = 0;
    this.playing = false;
    this.speed = 1;
    this.timer = null;
  }

  load(steps) {
    this.stop(false);
    this.steps = steps;
    this.index = 0;
    this.emit();
  }

  get currentStep() {
    return this.steps[this.index];
  }

  get isAtEnd() {
    return this.index === this.steps.length - 1;
  }

  emit() {
    this.onChange(this);
  }

  goTo(index) {
    this.stop(false);
    this.index = Math.max(0, Math.min(index, this.steps.length - 1));
    this.emit();
  }

  next() {
    this.goTo(this.index + 1);
  }

  previous() {
    this.goTo(this.index - 1);
  }

  restart() {
    this.goTo(0);
  }

  toggle() {
    if (this.playing) {
      this.stop();
      return;
    }
    if (this.isAtEnd) this.index = 0;
    this.playing = true;
    this.emit();
    this.schedule();
  }

  stop(emit = true) {
    this.playing = false;
    clearTimeout(this.timer);
    this.timer = null;
    if (emit && this.steps.length) this.emit();
  }

  setSpeed(speed) {
    this.speed = speed;
  }

  schedule() {
    if (!this.playing) return;
    this.timer = setTimeout(() => {
      if (this.isAtEnd) {
        this.stop();
        return;
      }
      this.index += 1;
      this.emit();
      this.schedule();
    }, 850 / this.speed);
  }
}
