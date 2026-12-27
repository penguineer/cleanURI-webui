import { expect, test, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import CleanUriForm from './CleanUriForm';

test.each([
    ['a result', () => ({ ok: true, json: async () => ({}) })],
    ['an error from the API', () => ({ ok: false, json: async () => ({ message: 'Invalid URI' }) })],
    ['a failed connection', () => Promise.reject(new Error('Failed to fetch'))]
])('sends the next request only after %s', async (_, answer) => {
    let respond;
    vi.stubGlobal('window', {});
    vi.stubGlobal('fetch', vi.fn(() => new Promise((resolve) => {
        respond = () => resolve(answer());
    })));

    // Nothing is mounted without a browser, so update the state here, with a delay like React.
    const form = new CleanUriForm({});
    form.setState = (state) => queueMicrotask(() => Object.assign(form.state, state));
    const html = () => renderToStaticMarkup(form.render());

    form.onSubmit('https://example.com/1');
    form.onSubmit('https://example.com/2');
    expect(fetch).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(html()).toContain('Processing request…'));
    expect(html()).toContain('value="https://example.com/1"');

    respond();
    await vi.waitFor(() => expect(html()).not.toContain('Processing request…'));
    form.onSubmit('https://example.com/3');
    expect(fetch).toHaveBeenCalledTimes(2);
});
