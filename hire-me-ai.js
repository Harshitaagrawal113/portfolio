(() => {
    const api = document.querySelector('meta[name="hire-me-ai-api"]')?.content.trim().replace(/\/$/, '');
    const root = document.createElement('div');
    root.className = 'hire-chat';
    root.innerHTML = `
        <section class="hire-chat-panel" id="hire-chat-panel" role="region" aria-label="Portfolio Assistant chat" hidden>
            <header class="hire-chat-header">
                <div><strong>Portfolio Assistant</strong><small>Ask about Harshita</small></div>
                <button type="button" class="hire-chat-close" aria-label="Close chat">×</button>
            </header>
            <div class="hire-chat-messages" role="log" aria-live="polite" tabindex="0" data-lenis-prevent></div>
            <form class="hire-chat-form">
                <input class="hire-chat-input" aria-label="Your question" placeholder="Ask a question…" maxlength="1000" required>
                <button class="hire-chat-send" type="submit" aria-label="Send question">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="m22 2-11 11"/></svg>
                </button>
            </form>
        </section>
        <div class="hire-chat-invite" aria-hidden="true">
            <strong>Are you curious about Harshita?</strong>
            <span>Get your answers through her portfolio assistant.</span>
        </div>
        <button type="button" class="hire-chat-launch" aria-expanded="false" aria-controls="hire-chat-panel">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2.1-4.2A8.5 8.5 0 1 1 21 11.5Z"/></svg>
            Portfolio Assistant
        </button>`;
    document.body.append(root);
    const panel = root.querySelector('.hire-chat-panel');
    const launch = root.querySelector('.hire-chat-launch');
    const invite = root.querySelector('.hire-chat-invite');
    const messages = root.querySelector('.hire-chat-messages');
    const form = root.querySelector('form');
    const input = root.querySelector('input');
    const send = root.querySelector('.hire-chat-send');
    let busy = false;
    panel.setAttribute('data-lenis-prevent', '');
    panel.addEventListener('wheel', event => {
        event.stopPropagation();
        if (event.ctrlKey) return;
        event.preventDefault();
        if (!messages.contains(event.target)) return;
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? messages.clientHeight : 1;
        messages.scrollTop += event.deltaY * unit;
    }, { passive: false });
    panel.addEventListener('touchmove', event => event.stopPropagation(), { passive: true });
    function plainAnswer(text) {
        return text
            .replace(/\*\*([^*]+)\*\*/g, '$1')
            .replace(/\*([^*\n]+)\*/g, '$1')
            .replace(/^\s*[*#]+\s*/gm, '')
            .replace(/\*/g, '')
            .trim();
    }
    function message(text, role) {
        const bubble = document.createElement('div');
        bubble.className = 'hire-chat-message ' + role;
        bubble.textContent = text;
        messages.append(bubble);
        messages.scrollTop = messages.scrollHeight;
        return bubble;
    }
    message("Hi, I’m Tukur, Harshita’s portfolio assistant. Curious about her skills, projects or education? I can answer that. How may I help you?", 'assistant');
    const suggestions = document.createElement('div');
    suggestions.className = 'hire-chat-suggestions';
    for (const question of ['What are her skills?', 'Tell me about her projects', 'What is her education?']) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = question;
        button.addEventListener('click', () => ask(question));
        suggestions.append(button);
    }
    messages.append(suggestions);
    function toggle(open) {
        panel.hidden = !open;
        invite.hidden = open;
        launch.setAttribute('aria-expanded', String(open));
        (open ? input : launch).focus({ preventScroll: true });
    }
    launch.addEventListener('click', () => toggle(panel.hidden));
    root.querySelector('.hire-chat-close').addEventListener('click', () => toggle(false));
    root.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !panel.hidden) toggle(false);
    });
    async function ask(value) {
        const question = value.trim();
        if (!question || busy) return;
        busy = true;
        send.disabled = true;
        suggestions.remove();
        message(question, 'user');
        input.value = '';
        const pending = message('Thinking…', 'assistant');
        try {
            if (!api) throw new Error('unconfigured');
            const response = await fetch(api + '/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question }),
                signal: AbortSignal.timeout(90000)
            });
            if (!response.ok) throw new Error('request failed');
            const data = await response.json();
            if (typeof data.answer !== 'string' || !data.answer.trim()) throw new Error('empty answer');
            pending.textContent = plainAnswer(data.answer);
        } catch {
            pending.textContent = api
                ? "I couldn’t connect right now. Please try again or use the email link in Socials."
                : "The assistant is not connected yet. You can reach Harshita through the email link in Socials.";
        } finally {
            busy = false;
            send.disabled = false;
            messages.scrollTop = messages.scrollHeight;
        }
    }
    form.addEventListener('submit', event => {
        event.preventDefault();
        ask(input.value);
    });
})();
