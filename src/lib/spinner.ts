export class Spinner {
  private frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏']
  private interval: ReturnType<typeof setInterval> | null = null
  private i = 0
  private _isSpinning = false
  private text = ''

  get isSpinning() {
    return this._isSpinning
  }

  start(text: string) {
    this.text = text
    this._isSpinning = true
    this.i = 0
    process.stdout.write(this.frames[0] + ' ' + text)
    this.interval = setInterval(() => {
      this.i = (this.i + 1) % this.frames.length
      process.stdout.write('\r' + this.frames[this.i] + ' ' + this.text)
    }, 80)
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval)
      this.interval = null
    }
    this._isSpinning = false
    process.stdout.write('\r')
    process.stdout.write(' '.repeat(this.text.length + 2))
    process.stdout.write('\r')
  }
}
