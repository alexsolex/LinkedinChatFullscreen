// ==UserScript==
// @name         LinkedIn Chat Fullscreen (Reliable Button)
// @namespace    http://tampermonkey.net/
// @version      6.0
// @description  Affiche le chat en plein écran
// @match        https://www.linkedin.com/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const BTN_CLASS = 'tm-fullscreen-btn';
    const ACTIVE_CLASS = 'tm-fullscreen-active';
    const HEADER_HEIGHT = 52;

    function injectButton(chat) {
        const controls = chat.querySelector('.msg-overlay-bubble-header__controls');
        if (!controls) return;

        // déjà présent
        if (controls.querySelector(`.${BTN_CLASS}`)) return;

        const btn = document.createElement('button');
        btn.className = `artdeco-button artdeco-button--circle artdeco-button--muted artdeco-button--1 artdeco-button--tertiary ${BTN_CLASS}`;

        btn.onclick = (e) => {
            e.stopPropagation();
            toggleFullscreen(chat);
            updateIcon(chat, btn);
        };

        updateIcon(chat, btn);

        controls.insertBefore(btn, controls.lastElementChild);
    }

    function updateIcon(chat, btn) {
        btn.innerHTML = chat.classList.contains(ACTIVE_CLASS)
            ? `<span style="font-size:14px;">🗗</span>`
            : `<span style="font-size:14px;">⛶</span>`;
    }

    function toggleFullscreen(chat) {
        if (chat.classList.contains(ACTIVE_CLASS)) {
            chat.classList.remove(ACTIVE_CLASS);

            chat.style.position = '';
            chat.style.top = '';
            chat.style.left = '';
            chat.style.width = '';
            chat.style.height = '';
            chat.style.bottom = '';
            chat.style.right = '';
        } else {
            chat.classList.add(ACTIVE_CLASS);

            chat.style.position = 'fixed';
            chat.style.top = HEADER_HEIGHT + 'px';
            chat.style.left = '0';
            chat.style.width = '100vw';
            chat.style.height = `calc(100vh - ${HEADER_HEIGHT}px)`;
            chat.style.bottom = 'auto';
            chat.style.right = 'auto';
            chat.style.zIndex = '9999';
        }
    }

    function observeChat(chat) {
        // observer spécifique au header de CE chat
        const observer = new MutationObserver(() => {
            injectButton(chat);
        });

        observer.observe(chat, {
            childList: true,
            subtree: true
        });

        // injection initiale
        injectButton(chat);
    }

    function init() {
        const chats = document.querySelectorAll('.msg-overlay-conversation-bubble');

        chats.forEach(chat => {
            // éviter double observer
            if (!chat.dataset.tmObserved) {
                chat.dataset.tmObserved = "true";
                observeChat(chat);
            }
        });
    }

    // observer global pour détecter nouveaux chats
    const globalObserver = new MutationObserver(init);
    globalObserver.observe(document.body, {
        childList: true,
        subtree: true
    });

    init();

})();
