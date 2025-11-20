import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

export type Theme = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private themeKey = 'vector_match_theme';
  private currentThemeSubject = new BehaviorSubject<Theme>('light');
  public currentTheme$ = this.currentThemeSubject.asObservable();
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    
    if (this.isBrowser) {
      // Load saved theme or default to light
      const savedTheme = localStorage.getItem(this.themeKey) as Theme;
      const initialTheme = (savedTheme === 'dark' || savedTheme === 'light') ? savedTheme : 'light';
      this.setTheme(initialTheme, !!savedTheme); // Save if it was already saved, otherwise use default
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

