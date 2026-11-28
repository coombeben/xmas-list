export const renderDescription = (text) => {
    if (!text) return null;

    const urlRegex = /((?:https?:\/\/|www\.)[^\s]+)/g;
    const parts = text.split(urlRegex);

    return parts.map((part, index) => {
        // With a capture group, split() puts the URLs at odd indices
        if (index % 2 === 1) {
            const href = part.startsWith("http") ? part : `https://${part}`;
            // Display only up to the query string / fragment; href keeps the full URL
            const display = part.split(/[?#]/)[0];
            return (
                <a
                    key={index}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {display}
                </a>
            );
        }
        return <span key={index}>{part}</span>;
    });
};
