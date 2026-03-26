import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-recipe-timer',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './recipe-timer-component.html',
  styleUrl: './recipe-timer-component.scss'
})
export class RecipeTimerComponent implements OnInit, OnDestroy {
  @Input() timerMinutes: number = 0;

  timeLeftInSeconds: number = 0;
  totalSeconds: number = 0;
  isRunning: boolean = false;
  isCompleted: boolean = false;
  private intervalId: any = null;

  ngOnInit() {
    this.resetTimer();
  }

  ngOnDestroy() {
    this.clearInterval();
  }

  get displayMinutes(): string {
    return Math.floor(this.timeLeftInSeconds / 60).toString().padStart(2, '0');
  }

  get displaySeconds(): string {
    return (this.timeLeftInSeconds % 60).toString().padStart(2, '0');
  }

  get progressPercentage(): number {
    if (this.totalSeconds === 0) return 0;
    return ((this.totalSeconds - this.timeLeftInSeconds) / this.totalSeconds) * 100;
  }

  toggleTimer() {
    if (this.isCompleted) return;

    if (this.isRunning) {
      this.pauseTimer();
    } else {
      this.startTimer();
    }
  }

  startTimer() {
    if (this.timeLeftInSeconds <= 0 || this.isCompleted) return;

    this.isRunning = true;
    this.intervalId = setInterval(() => {
      this.timeLeftInSeconds--;

      if (this.timeLeftInSeconds <= 0) {
        this.completeTimer();
      }
    }, 1000);
  }

  pauseTimer() {
    this.isRunning = false;
    this.clearInterval();
  }

  resetTimer() {
    this.clearInterval();
    this.totalSeconds = this.timerMinutes * 60;
    this.timeLeftInSeconds = this.totalSeconds;
    this.isRunning = false;
    this.isCompleted = false;
  }

  private completeTimer() {
    this.isRunning = false;
    this.isCompleted = true;
    this.timeLeftInSeconds = 0;
    this.clearInterval();

    // Play notification sound
    this.playNotificationSound();
  }

  private clearInterval() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private playNotificationSound() {
    // Simple beep sound when timer completes
    const audio = new Audio();
    audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjGH0fPTgjMGHm7A7+OZRQ0PW6vl764aFAg8k9f0xnctAgxYpePuvGYeCUGS0/PWhSUN';
    audio.play().catch(e => console.log('Audio play failed:', e));
  }
}