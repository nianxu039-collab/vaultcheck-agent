'use strict';
// VaultCheck Agent — a privacy agent that answers eligibility questions
// with yes/no only. Raw private data never leaves the vault boundary:
// callers (including an AI agent) receive a boolean and an audit entry,
// never the underlying value. This mirrors Terminal 3's model where a
// TEE contract holds sensitive data and agents act on scoped, revocable
// delegation instead of standing access to raw PII.

class PrivateVault {
  constructor(ownerId) {
    this.ownerId = ownerId;
    this._data = new Map();       // private: never returned by any method
    this._grants = new Map();     // agentId -> Set of allowed question names
    this._audit = [];
  }

  // Owner stores a private fact. Write-only from the outside.
  store(key, value) {
    this._data.set(key, value);
    return { stored: key };
  }

  // Owner grants an agent permission to ask specific questions only.
  grant(agentId, questions) {
    if (!this._grants.has(agentId)) this._grants.set(agentId, new Set());
    for (const q of questions) this._grants.get(agentId).add(q);
    this._log('grant', agentId, questions.join(','));
    return { agentId, allowed: [...this._grants.get(agentId)] };
  }

  // Owner can revoke at any time; revocation takes effect immediately.
  revoke(agentId) {
    const had = this._grants.delete(agentId);
    this._log('revoke', agentId, '');
    return { agentId, revoked: had };
  }

  _log(action, agentId, detail) {
    this._audit.push({ at: new Date().toISOString(), action, agentId, detail });
  }

  auditLog() {
    return this._audit.map((e) => ({ ...e }));
  }

  // The only read path. Returns { answer: boolean } — never the raw value.
  ask(agentId, question) {
    const allowed = this._grants.get(agentId);
    if (!allowed || !allowed.has(question)) {
      this._log('denied', agentId, question);
      return { answer: null, error: 'not_delegated', question };
    }
    const answer = this._evaluate(question);
    this._log('ask', agentId, question);
    return { answer, question };
  }

  _evaluate(question) {
    const d = this._data;
    switch (question) {
      case 'is_adult': {
        const dob = d.get('date_of_birth');
        if (!dob) return false;
        const ageMs = Date.now() - new Date(dob).getTime();
        return ageMs >= 18 * 365.25 * 24 * 3600 * 1000;
      }
      case 'has_verified_email':
        return d.get('email_verified') === true;
      case 'income_above_threshold': {
        const income = d.get('annual_income_usd');
        return typeof income === 'number' && income >= 10000;
      }
      case 'has_passport':
        return d.get('has_passport') === true;
      default:
        return false;
    }
  }
}

module.exports = { PrivateVault };
