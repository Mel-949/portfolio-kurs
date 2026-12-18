/*
  Vergrößerte Bildansicht für die Projektgalerien.

  Im HTML ist jedes Galeriebild ein Link auf die Bilddatei. Ohne JavaScript öffnet der Link das Bild
  direkt. Mit diesem Skript öffnet stattdessen ein Dialog (<dialog>) mit dem großen Bild.

  Bedienung:
  - Klick, Tipp oder Enter auf ein Bild öffnet die große Ansicht. Der Fokus springt auf "Schließen".
  - "Schließen", Esc oder ein Klick neben das Bild schließen die Ansicht.
  - Danach liegt der Fokus wieder auf dem Bild, das angeklickt wurde.
*/
(function () {
  'use strict';

  var dialog = document.getElementById('lightbox');
  if (!dialog || typeof dialog.showModal !== 'function') {
    return; // Ältere Browser: die Links öffnen das Bild direkt
  }

  var titel = dialog.querySelector('.lightbox__titel');
  var bild = dialog.querySelector('.lightbox__bild img');
  var schliessen = dialog.querySelector('.lightbox__schliessen');
  var ausloeser = null;

  function oeffnen(link) {
    var vorschau = link.querySelector('img');
    var beschriftung = link.parentElement.querySelector('figcaption');

    ausloeser = link;
    bild.src = link.getAttribute('href');
    bild.alt = vorschau ? vorschau.alt : '';
    titel.textContent = beschriftung ? beschriftung.textContent : '';
    dialog.showModal();
    schliessen.focus();
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest('.galerie__link');
    if (link) {
      event.preventDefault();
      oeffnen(link);
    }
  });

  schliessen.addEventListener('click', function () {
    dialog.close();
  });

  // Klick auf den abgedunkelten Hintergrund (außerhalb des Dialogs) schließt
  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  // Gilt für Schließen-Knopf, Esc und Hintergrundklick: Fokus zurückgeben, Bild leeren
  dialog.addEventListener('close', function () {
    bild.removeAttribute('src');
    if (ausloeser) {
      ausloeser.focus();
      ausloeser = null;
    }
  });
})();
