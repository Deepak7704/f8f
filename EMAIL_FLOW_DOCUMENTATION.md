# Email Automation Flow Documentation

## Overview
The email automation system follows this pattern: **email-checker → agent → send-response** to automatically respond to incoming emails using AI-generated responses.

## Data Flow Architecture

### 1. Email Monitoring (email-monitor.ts)
- **Purpose**: Continuously monitors Gmail accounts via IMAP for new unseen emails
- **Frequency**: Runs every minute via cron job
- **Process**:
  - Connects to Gmail via IMAP using app passwords
  - Fetches UNSEEN emails from INBOX
  - Parses email content (subject, from, body, messageId)
  - Stores parsed emails in `EmailWatchResponseList` collection with status "pending"

```typescript
// EmailWatchResponseList document structure
{
  email: string,              // Gmail account being monitored
  emailFrom: string,          // Sender's email address
  workflowId: string,         // Associated workflow ID
  userId: string,             // User ID
  executionId: string,        // Created during workflow processing
  receivedMessage: {
    subject: string,
    from: string,
    body: string,
    messageId: string,        // IMAP UID for threading replies
    to: string               // Recipient (monitored email)
  },
  response: string,           // AI-generated response (added by agent)
  status: "pending" | "processed" | "sent"
}
```

### 2. Workflow Processing (workflow-processor.ts)
- **Purpose**: Processes pending emails and triggers workflow executions
- **Frequency**: Runs every minute via cron job
- **Process**:
  - Finds `EmailWatchResponseList` entries with status "pending"
  - Creates workflow execution with email data as `inputPayload`
  - Updates the entry with `executionId`
  - Starts the workflow execution via Worker class

```typescript
// Execution inputPayload structure
{
  workflowId: string,
  executionId: string,
  userId: string,
  emailWatchId: string,      // Direct reference to EmailWatchResponseList
  body: receivedMessage,     // Original email data for backward compatibility
  emailData: receivedMessage // Cleaner access to email data
}
```

### 3. Workflow Execution (Worker class)
- **Purpose**: Orchestrates the execution of workflow nodes in correct order
- **Process**:
  - Gets sorted nodes using topological sort (handles dependencies)
  - Executes nodes sequentially: email-checker → agent → send-response
  - Passes data between nodes via `nodeOutputs` and `executionContext`

### 4. Node Execution Flow

#### A. Email-Checker Node
- **Purpose**: Sets up email monitoring for a Gmail account
- **Input**: Gmail credentials (email + app password)
- **Output**: Confirmation that email monitoring is active
- **Process**: Adds email account to `mailWatch` Map for continuous monitoring

#### B. Agent Node
- **Purpose**: Generates AI-powered response to received email
- **Input**: 
  - Email data from `executionContext.inputPayload.emailData`
  - OpenAI credentials and prompt configuration
- **Process**:
  - Uses LangChain + OpenRouter (Grok model) to generate response
  - Saves response to `AgentNodeResponse` collection
  - Updates `EmailWatchResponseList` status to "processed" and adds response
- **Output**: 
  ```typescript
  {
    response: string,        // AI-generated response
    emailData: object,       // Original email data (passed through)
    originalMessage: object  // Alias for backward compatibility
  }
  ```

#### C. Send-Response Node  
- **Purpose**: Sends AI-generated reply via Gmail SMTP
- **Input**:
  - Email data from agent node output or execution context
  - AI response from agent node output
  - Gmail credentials for SMTP
- **Process**:
  - Uses nodemailer with Gmail SMTP + app password
  - Sends reply with proper threading (inReplyTo, references)
  - Updates `EmailWatchResponseList` status to "sent"
  - Marks execution as "completed"

## Key Improvements Made

### 1. Enhanced Data Flow
- Added `emailWatchId` to directly reference `EmailWatchResponseList` entries
- Added `emailData` field for cleaner email data access
- Agent node now passes through email data to send-response node

### 2. Better Error Handling
- Direct ID lookups with fallback to query-based lookups
- Improved error messages showing what data is missing
- More detailed logging for debugging

### 3. Robust Email Processing
- Handles both text and HTML email bodies
- Includes recipient email (`to` field) for proper reply threading  
- Stores more email metadata for debugging

### 4. Improved Status Tracking
- Clear status progression: pending → processed → sent
- Better logging at each stage
- Execution context preserves all necessary metadata

## Usage Example

1. **Setup**: Create workflow with nodes: email-checker → agent → send-response
2. **Configure**:
   - Email-checker: Gmail credentials (email + app password)
   - Agent: OpenAI credentials + response prompt
   - Send-response: Gmail credentials + reply subject template
3. **Activate**: Enable the workflow
4. **Monitor**: System automatically:
   - Monitors Gmail inbox
   - Processes new emails with AI
   - Sends intelligent replies

## Debugging Tips

- Check `EmailWatchResponseList` collection for email processing status
- Monitor server logs for IMAP connection issues
- Verify Gmail app passwords are correctly configured
- Ensure OpenAI API key has sufficient credits
- Check execution status in `Execution` collection

## Security Notes

- Uses Gmail app passwords (not OAuth) for IMAP/SMTP
- API keys are encrypted in credential storage
- User data isolation via userId filtering
- Secure IMAP/SMTP connections (TLS enabled)
