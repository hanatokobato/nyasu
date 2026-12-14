import rehypeSanitize from 'rehype-sanitize';

// The markdown viewer turns raw HTML in card text into elements. Sanitizing
// keeps safe tags such as the back's <h1> and drops scripts, iframes and
// event handlers.
export const sanitizePlugins = [rehypeSanitize];
