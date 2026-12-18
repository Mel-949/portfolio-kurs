/*
  Chat-Assistent: wird erst nach einem Klick geladen.

  Beim Seitenaufruf passiert nichts. Es gibt keine Anfrage an jsDelivr und keinen Eintrag im
  lokalen Speicher. Erst der Klick auf "Fragen an mein Portfolio" lädt Stil und Skript des
  n8n-Chats (@n8n/chat) von jsDelivr, startet ihn und öffnet das Chatfenster.

  Bedienung:
  - Der eigene Knopf öffnet und schließt das Fenster. Nach dem Öffnen steht der Fokus im Eingabefeld.
  - Esc schließt den Chat und gibt den Fokus an den Knopf zurück.
  - Ein zweiter Klick lädt nichts doppelt, er öffnet oder schließt nur das Fenster.
  - Der Knopf des Pakets selbst ist per CSS unsichtbar. Er wird hier nur per Skript betätigt.
*/
(function () {
  'use strict';

  var button = document.querySelector('.chat-start');
  var hint = document.getElementById('chat-hinweis');
  var status = document.getElementById('chat-status');

  if (!button) {
    return;
  }

  var STYLE_URL = 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/style.css';
  var SCRIPT_URL = 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js';

  var loading = false;   // Laden läuft gerade
  var started = false;   // createChat wurde aufgerufen
  var open = false;      // Fenster ist sichtbar

  function say(text) {
    if (status) {
      status.textContent = text;
    }
  }

  function setOpen(value) {
    open = value;
    button.setAttribute('aria-expanded', String(value));
  }

  // Wartet, bis ein Element im Chat existiert (das Paket baut es erst nach dem Start auf).
  function waitFor(selector, timeout) {
    return new Promise(function (resolve) {
      var begin = Date.now();
      (function check() {
        var el = document.querySelector(selector);
        if (el || Date.now() - begin > timeout) {
          resolve(el);
        } else {
          window.setTimeout(check, 50);
        }
      })();
    });
  }

  function focusInput() {
    waitFor('#n8n-chat textarea', 2000).then(function (input) {
      if (input) {
        input.focus();
      }
    });
  }

  function loadStyle() {
    return new Promise(function (resolve, reject) {
      // Nach einem Fehlversuch nicht ein zweites Mal einbinden
      if (document.querySelector('link[data-chat-stil]')) {
        resolve();
        return;
      }
      var link = document.createElement('link');
      link.setAttribute('data-chat-stil', '');
      link.rel = 'stylesheet';
      link.href = STYLE_URL;
      link.onload = resolve;
      link.onerror = function () {
        link.remove();
        reject(new Error('Stil nicht geladen'));
      };
      document.head.appendChild(link);
    });
  }

  function startChat() {
    return loadStyle()
      .then(function () { return import(SCRIPT_URL); })
      .then(function (paket) {
        paket.createChat({
          webhookUrl: 'https://ki-bta.app.n8n.cloud/webhook/dd074b56-bfeb-4adf-8852-d30a4191a233/chat',
          loadPreviousSession: false,
          defaultLanguage: 'en',
          initialMessages: ['Hallo! Fragen Sie mich etwas zu Melanies Erfahrung, Weiterbildung und Projekten.'],
          i18n: {
            en: {
              title: 'Fragen an mein Portfolio',
              subtitle: 'KI-gestützt. Bitte keine persönlichen Daten eingeben.',
              footer: '',
              getStarted: 'Neues Gespräch',
              inputPlaceholder: 'Ihre Frage ...',
            },
          },
        });
        started = true;
        return waitFor('#n8n-chat .chat-window-toggle', 3000);
      });
  }

  function togglePackageWindow() {
    var toggle = document.querySelector('#n8n-chat .chat-window-toggle');
    if (toggle) {
      toggle.click();
    }
    return Boolean(toggle);
  }

  function close() {
    togglePackageWindow();
    setOpen(false);
    button.focus();
  }

  button.addEventListener('click', function () {
    if (loading) {
      return;
    }

    if (started) {
      if (open) {
        close();
      } else if (togglePackageWindow()) {
        setOpen(true);
        focusInput();
      }
      return;
    }

    loading = true;
    button.setAttribute('aria-busy', 'true');
    say('Der Chat wird geladen.');

    startChat()
      .then(function (toggle) {
        if (!toggle) {
          throw new Error('Chatfenster nicht gefunden');
        }
        toggle.click();
        setOpen(true);
        if (hint) {
          hint.hidden = true;
        }
        say('Der Chat ist geöffnet.');
        focusInput();
      })
      .catch(function () {
        say('Der Chat konnte nicht geladen werden. Bitte versuchen Sie es später noch einmal.');
        if (hint) {
          hint.textContent = 'Der Chat konnte nicht geladen werden. Bitte versuchen Sie es später noch einmal.';
        }
      })
      .then(function () {
        loading = false;
        button.removeAttribute('aria-busy');
      });
  });

  document.addEventListener('keydown', function (event) {
    // Esc in der vergrößerten Bildansicht gehört dem Dialog
    if (event.key === 'Escape' && open && !document.querySelector('dialog[open]')) {
      close();
    }
  });
})();
