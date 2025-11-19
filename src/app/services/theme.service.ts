import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

export type Theme = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private themeKey = 'hirex_theme';
  private currentThemeSubject = new BehaviorSubject<Theme>('dark');
  public currentTheme$ = this.currentThemeSubject.asObservable();
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    
    if (this.isBrowser) {
      // Load saved theme or default to dark
      const savedTheme = localStorage.getItem(this.themeKey) as Theme;
      const initialTheme = savedTheme || 'dark';
      this.setTheme(initialTheme, false); // Don't save if it's the default
    }
  }

  getCurrentTheme(): Theme {
    return this.currentThemeSubject.value;
  }

  toggleTheme(): void {
    const newTheme = this.currentThemeSubject.value === 'dark' ? 'light' : 'dark';
    this.setTheme(newTheme);
  }

  setTheme(theme: Theme, save: boolean = true): void {
    this.currentThemeSubject.next(theme);
    
    if (this.isBrowser) {
      document.documentElement.setAttribute('data-theme', theme);
      
      if (save) {
        localStorage.setItem(this.themeKey, theme);
      }
    }
  }
}

