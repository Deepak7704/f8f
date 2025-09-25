// Mock IMAP function for testing workflow logic
export async function getMockEmails() {
    console.log('Using mock email service for testing');

    // Simulate some received emails
    return {
        '12345': {
            subject: 'Test Email',
            from: {
                value: [{ address: 'sender@example.com' }]
            },
            text: 'This is a test email body',
            messageId: '12345'
        },
        '12346': {
            subject: 'Another Test Email',
            from: {
                value: [{ address: 'another@example.com' }]
            },
            text: 'This is another test email',
            messageId: '12346'
        }
    };
}

// Alternative Gmail IMAP configuration that might work better
export function getAlternativeImapConfig(email: string, appPassword: string) {
    return {
        user: email,
        password: appPassword,
        host: "imap.gmail.com",
        port: 993,
        tls: true,
        // Try without custom TLS options first
        connTimeout: 20000,
        authTimeout: 10000,
        debug: false // Disable debug to reduce noise
    };
}
