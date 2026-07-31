import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type SecurityMode = 'secure' | 'vulnerable';

@Injectable({
  providedIn: 'root'
})
export class SecurityModeService {
  private modeSubject = new BehaviorSubject<SecurityMode>('secure');
  public mode$: Observable<SecurityMode> = this.modeSubject.asObservable();

  setSecurityMode(mode: SecurityMode): void {
    this.modeSubject.next(mode);
  }

  getSecurityMode(): SecurityMode {
    return this.modeSubject.getValue();
  }

  isSecure(): boolean {
    return this.modeSubject.getValue() === 'secure';
  }
}
