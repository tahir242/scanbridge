import { JsonPipe } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';

@Component({
  selector: 'app-root',
  imports: [JsonPipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly scanner = viewChild.required<ElementRef<HTMLElement>>('scanner');
  protected readonly response = signal<unknown>(null);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const element = this.scanner().nativeElement;
      const onUploaded = (event: Event) =>
        this.response.set((event as CustomEvent<{ response: unknown }>).detail.response);

      element.addEventListener('scanbridge:uploaded', onUploaded);
      destroyRef.onDestroy(() => element.removeEventListener('scanbridge:uploaded', onUploaded));
    });
  }
}