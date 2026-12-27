import { describe, expect, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import UriInputForm from './UriInputForm';

const render = (pending) =>
    renderToStaticMarkup(
        <UriInputForm requestUri="https://example.com"
                      pending={pending}
                      changeHandler={() => {}}
                      submitHandler={() => {}}/>
    );

describe('UriInputForm', () => {
    test('shows no activity without an ongoing request', () => {
        const html = render(false);

        expect(html).toContain('<div class="input-form">');
        expect(html).toContain('<span role="status"></span>');
        expect(html).toContain('<input type="submit" value="▶️"/>');
    });

    test('shows an ongoing request', () => {
        const html = render(true);

        expect(html).toContain('<div class="input-form pending">');
        expect(html).toContain('<span role="status">Processing request…</span>');
        expect(html).toContain('<input type="submit" value="⏳"/>');
    });
});
