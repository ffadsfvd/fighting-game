// A one-line text description of what is on screen, written to the page's aria-live status element
// so a screen reader hears the screen changes, the round calls and the result.
export function describeState(screenId, match, result) {
  if (screenId === 'title') return 'VOLTHALLA title screen. Up and down choose, Enter selects.';
  if (screenId === 'select') return 'Character select. Player one A and D, F confirms. Player two arrows, J confirms.';
  if (screenId === 'howto') return 'How to play.';
  if (screenId === 'settings') return 'Settings. Left and right change the volume.';
  if (screenId === 'result' && result) return `${result.names[result.winner]} wins the match, rounds ${result.wins[0]} to ${result.wins[1]}.`;
  if (screenId === 'fight' && match) {
    const [a, b] = match.f;
    if (match.phase === 'intro') return `Round ${match.round}: ${a.name} against ${b.name}.`;
    if (match.phase === 'roundEnd') return match.roundWinner >= 0 ? `${match.f[match.roundWinner].name} takes round ${match.round} by ${match.endReason}.` : 'Round drawn.';
    return `Round ${match.round} live.`;
  }
  return '';
}

export function updateStatus(el, text) {
  if (el && el.textContent !== text) el.textContent = text;
}
