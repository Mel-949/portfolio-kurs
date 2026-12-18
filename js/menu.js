/*
  Menü für schmale Bildschirme.

  Das Menü ist im HTML eine normale Linkliste. Dieses Skript macht daraus auf dem
  Smartphone ein auf- und zuklappbares Menü. Ob es offen ist, steht allein im
  Attribut aria-expanded des Knopfes. Das CSS richtet sich danach.

  Bedienung:
  - Knopf "Menü" öffnet und schließt. Beim Öffnen springt der Fokus auf den ersten Eintrag.
  - Esc schließt und gibt den Fokus an den Knopf zurück.
  - Ein Klick auf einen Eintrag schließt das Menü.
  - Ein Klick oder Tabulatorschritt außerhalb der Kopfzeile schließt das Menü.
  - Auf dem Desktop (ab 960 px) ist das Menü immer sichtbar, das Skript schließt es dann.
*/
(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');

  if (!header || !toggle || !nav) {
    return;
  }

  var desktop = window.matchMedia('(min-width: 960px)');

  function isOpen() {
    return toggle.getAttribute('aria-expanded') === 'true';
  }

  function open() {
    toggle.setAttribute('aria-expanded', 'true');
    var firstLink = nav.querySelector('a');
    if (firstLink) {
      firstLink.focus();
    }
  }

  function close(returnFocus) {
    toggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) {
      toggle.focus();
    }
  }

  toggle.addEventListener('click', function () {
    if (isOpen()) {
      close(false);
    } else {
      open();
    }
  });

  header.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && isOpen()) {
      close(true);
    }
  });

  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) {
      close(false);
    }
  });

  // Fokus verlässt die Kopfzeile (z. B. per Tab): Menü schließen
  header.addEventListener('focusout', function (event) {
    var target = event.relatedTarget;
    if (isOpen() && target && !header.contains(target)) {
      close(false);
    }
  });

  // Klick neben die Kopfzeile: Menü schließen
  document.addEventListener('click', function (event) {
    if (isOpen() && !header.contains(event.target)) {
      close(false);
    }
  });

  // Wechsel auf Desktop-Breite: Zustand zurücksetzen
  function onBreakpointChange(event) {
    if (event.matches) {
      close(false);
    }
  }

  if (desktop.addEventListener) {
    desktop.addEventListener('change', onBreakpointChange);
  } else {
    desktop.addListener(onBreakpointChange); // ältere Browser
  }
})();
