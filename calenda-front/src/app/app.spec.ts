import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { API_BASE_URL } from './core/api.config';

describe('Navigation Calenda', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(),
        {provide: API_BASE_URL, useValue: '/api'}],
    }).compileComponents();
  });

  it('conserve les accès publics et le logo', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('.brandLogo')?.getAttribute('src')).toContain('logo-calenda.webp');
    expect(Array.from(root.querySelectorAll('nav a'), a => a.getAttribute('href')))
      .toEqual(['/', '/calendar', '/news', '/contact']);
    expect(root.querySelector('.login')?.getAttribute('href')).toBe('/login');
  });

  it('ouvre le menu mobile et le referme avec Échap', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.burger');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape'}));
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });
});
