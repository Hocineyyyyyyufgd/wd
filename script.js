const ACTIONS = {
    commands: {
        className: 'commands-open',
        onToggle: (isActive, context) => {
            const { commandsPanel, focusInput } = context;
            if (commandsPanel) {
                commandsPanel.setAttribute('aria-hidden', String(!isActive));
            }
            if (typeof focusInput === 'function') {
                window.requestAnimationFrame(() => focusInput());
            }
        },
    },
    contrast: {
        className: 'contrast-high',
    },
};

document.addEventListener('DOMContentLoaded', () => {
    const frame = document.querySelector('.app-frame');
    const buttons = Array.from(document.querySelectorAll('.terminal-button'));
    const statusLed = document.querySelector('.status-led');
    const statusLabel = document.querySelector('.status-label');
    const commandsPanel = document.querySelector('.terminal__commands');
    const terminalForm = document.querySelector('.terminal__form');
    const terminalInput = document.querySelector('.terminal__input-field');
    const terminalLog = document.querySelector('.terminal__log');

    if (!frame || buttons.length === 0 || !terminalLog) {
        return;
    }

    const commandButton = buttons.find((btn) => btn.dataset.action === 'commands');
    const contrastButton = buttons.find((btn) => btn.dataset.action === 'contrast');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const initialLogMarkup = terminalLog.innerHTML;

    const focusInput = () => {
        if (!terminalInput || terminalInput.disabled) {
            return;
        }
        terminalInput.focus();
        const { value } = terminalInput;
        terminalInput.setSelectionRange(value.length, value.length);
    };

    const setInputEnabled = (enabled) => {
        if (!terminalInput) {
            return;
        }
        terminalInput.disabled = !enabled;
        terminalInput.setAttribute('aria-disabled', String(!enabled));
        terminalInput.placeholder = enabled ? 'Type a command...' : 'System offline...';

        if (enabled) {
            window.requestAnimationFrame(() => focusInput());
        }
    };

    const setPowerState = (isOn) => {
        if (!statusLed || !statusLabel) {
            return;
        }

        statusLed.classList.toggle('led-off', !isOn);
        statusLabel.textContent = isOn ? 'ONLINE' : 'STANDBY';
    };

    const escapeHtml = (value) => value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const scrollLogToEnd = () => {
        if (typeof terminalLog.scrollTo === 'function') {
            terminalLog.scrollTo({
                top: terminalLog.scrollHeight,
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
            });
        } else {
            terminalLog.scrollTop = terminalLog.scrollHeight;
        }
    };

    const appendLogEntry = (role, message) => {
        const entry = document.createElement('p');
        entry.className = 'terminal__entry';

        if (role === 'user') {
            entry.classList.add('terminal__entry--user');
            entry.innerHTML = `<span class="prompt">$</span> ${escapeHtml(message)}`;
        } else {
            entry.classList.add('terminal__entry--system');
            entry.innerHTML = `<span class="prompt prompt--system">AI&gt;</span> ${escapeHtml(message)}`;
        }

        terminalLog.append(entry);
        scrollLogToEnd();
    };

    const appendSystemResponse = (message) => {
        if (Array.isArray(message)) {
            message.forEach((line) => appendLogEntry('system', line));
            return;
        }

        appendLogEntry('system', message);
    };

    const prepareForRedirect = (delay = 600) => {
        frame.classList.add('power-off');
        frame.classList.remove('commands-open', 'contrast-high');

        setPowerState(false);
        setInputEnabled(false);

        buttons.forEach((btn) => {
            const isPower = btn.dataset.action === 'power';
            btn.setAttribute('aria-pressed', String(isPower));
            btn.disabled = true;
        });

        if (commandsPanel) {
            commandsPanel.setAttribute('aria-hidden', 'true');
        }

        window.setTimeout(() => {
            window.location.href = 'portfolio.html';
        }, delay);
    };

    const handleCommand = (rawCommand) => {
        const command = rawCommand.trim();

        if (!command) {
            return;
        }

        const normalized = command.toLowerCase();

        switch (normalized) {
            case 'help':
                appendSystemResponse([
                    'Available commands: projects, skills, contact, contrast, launch, clear, commands, help.',
                    'Tip: Use the COMMANDS button or type "commands" to toggle the on-screen reference.',
                ]);
                break;
            case 'projects':
                appendSystemResponse([
                    'Project manifest primed with recent experiments and client work.',
                    'Type "launch" to jump into the portfolio and explore each case study.',
                ]);
                break;
            case 'skills':
                appendSystemResponse([
                    'Core disciplines: creative coding, full-stack JavaScript, and immersive UX prototyping.',
                    'Toolkit highlights: React, Three.js, WebGL, Node, and rapid design-first iteration.',
                ]);
                break;
            case 'contact':
                appendSystemResponse([
                    'Primary channel: hello@hocine.dev (replace with your preferred address).',
                    'Signal ready for collaborations, consultations, and speaking engagements.',
                ]);
                break;
            case 'commands': {
                if (frame.classList.contains('commands-open')) {
                    appendSystemResponse('Command reference already visible.');
                } else {
                    appendSystemResponse('Displaying command reference overlay.');
                    commandButton?.click();
                }
                break;
            }
            case 'contrast': {
                if (!contrastButton) {
                    appendSystemResponse('Contrast controls unavailable.');
                    break;
                }

                contrastButton.click();
                appendSystemResponse(frame.classList.contains('contrast-high')
                    ? 'Contrast boost engaged.'
                    : 'Contrast restored to default.');
                break;
            }
            case 'launch':
                appendSystemResponse('Routing to immersive portfolio interface...');
                prepareForRedirect(450);
                break;
            case 'clear':
                terminalLog.innerHTML = initialLogMarkup;
                appendSystemResponse('Terminal buffer cleared. Standing by for new instructions.');
                break;
            default:
                appendSystemResponse(`Unrecognized command "${command}". Type "help" to review available options.`);
                break;
        }
    };

    buttons.forEach((button) => {
        button.addEventListener('click', () => {
            const action = button.dataset.action;

            if (action === 'power') {
                button.disabled = true;
                prepareForRedirect(600);
                return;
            }

            if (frame.classList.contains('power-off') || button.disabled) {
                return;
            }

            const config = ACTIONS[action];

            if (!config) {
                return;
            }

            const isActive = button.getAttribute('aria-pressed') === 'true';
            const nextState = !isActive;

            button.setAttribute('aria-pressed', String(nextState));
            frame.classList.toggle(config.className, nextState);

            if (typeof config.onToggle === 'function') {
                config.onToggle(nextState, { frame, commandsPanel, buttons, focusInput });
            }
        });
    });

    if (commandsPanel) {
        commandsPanel.setAttribute('aria-hidden', 'true');
    }

    if (terminalForm && terminalInput) {
        terminalForm.addEventListener('submit', (event) => {
            event.preventDefault();

            if (frame.classList.contains('power-off') || terminalInput.disabled) {
                return;
            }

            const value = terminalInput.value.trim();

            if (!value) {
                terminalInput.value = '';
                focusInput();
                return;
            }

            appendLogEntry('user', value);
            handleCommand(value);
            terminalInput.value = '';
            focusInput();
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && frame.classList.contains('commands-open')) {
            commandButton?.setAttribute('aria-pressed', 'false');
            frame.classList.remove('commands-open');
            if (commandsPanel) {
                commandsPanel.setAttribute('aria-hidden', 'true');
            }
            focusInput();
        }
    });

    setPowerState(true);
    setInputEnabled(true);
    focusInput();
});
