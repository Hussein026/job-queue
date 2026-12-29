import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
describe('App', () => {
  function start() {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(App);
    return { fixture, http: TestBed.inject(HttpTestingController) };
  }
  it('shows a Retry button for a failed job', async () => {
    const { fixture, http } = start();
    http.expectOne('/api/jobs').flush([{ _id: '1', type: 'fail', text: 'x', status: 'failed', result: '', worker: '' }]);
    http.expectOne('/api/stats').flush({ queued: 0, running: 0, done: 0, failed: 1 });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Retry');
  });
  it('sends a new job', () => {
    const { fixture, http } = start();
    const input: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
    input.value = 'hello';
    input.dispatchEvent(new Event('input'));
    fixture.nativeElement.querySelector('aside button').click();
    const request = http.expectOne((r) => r.method === 'POST');
    expect(request.request.body).toEqual({ type: 'uppercase', text: 'hello' });
  });
});

