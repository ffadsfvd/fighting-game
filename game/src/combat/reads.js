// Reads: the exchanges won by reading the opponent rather than by reacting. A whiff punish (hitting
// a move that missed while it recovers), a counter-hit (hitting a move while it starts up) and a parry
// (a block pressed on the right frame) each add one READ to the player who made it. The latest read
// is written up as a one-line caption from the real move data and the real frame it landed on.
const CAPTION_FRAMES = 260;

export class ReadTracker {
  constructor() { this.count = [0, 0]; this.caption = ''; this.timer = 0; this.color = '#fff'; }

  tick() { if (this.timer > 0) this.timer -= 1; }

  // Called before the outcome is applied, while the defender's own move is still on record.
  note(i, att, def, move, result, punish, frames) {
    const dm = def.move;
    if (punish && dm) {
      const into = def.moveFrame - dm.startup - dm.active;
      this._read(i, `${def.name}'s ${dm.name} missed \u2013 ${att.name}'s ${move.name} landed ${into}f into its ${dm.recovery}f recovery`, '#ff9a4a');
      frames.mark(i, 'PUNISH', '#ff7a1a');
    } else if (result === 'counter' && dm) {
      const when = def.moveFrame < dm.startup ? `on frame ${def.moveFrame} of its ${dm.startup}f startup`
        : `${def.moveFrame - dm.startup - dm.active}f into its ${dm.recovery}f recovery`;
      this._read(i, `COUNTER-HIT: ${att.name}'s ${move.name} beat ${def.name}'s ${dm.name} ${when}`, '#ffe14d');
      frames.mark(i, 'COUNTER', '#ffe14d');
    } else if (result === 'parry') {
      this._read(1 - i, `${def.name} PARRIED ${att.name}'s ${move.name} \u2013 ${att.name} is left in ${move.recovery}f of recovery`, '#38e8c6');
      frames.mark(1 - i, 'PARRY', '#38e8c6');
    }
  }

  _read(i, text, color) { this.count[i] += 1; this.caption = text; this.timer = CAPTION_FRAMES; this.color = color; }

  get showing() { return this.timer > 0; }
}
