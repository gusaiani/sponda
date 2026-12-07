/**
 * The Poema track record as Poema publishes it on poe.ma, in Portuguese.
 * The site footer is the only reader: it localizes these figures through
 * trackRecord.ts before printing them.
 *
 * The emails read their own copy in backend/accounts/branding.py. Nothing
 * imports one from the other, so a refresh has to edit both files:
 * backend/tests/test_branding.py fails when the two disagree.
 *
 * Write the period as mmm/yyyy-mmm/yyyy with Portuguese month abbreviations
 * and a plain hyphen. trackRecord.ts and the English email are derived from
 * that shape.
 */

export const POEMA_RETURN = "382,73%";
export const IBOVESPA_RETURN = "209,40%";
export const POEMA_PERIOD = "jan/2017-set/2026";
