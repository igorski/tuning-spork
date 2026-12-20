/**
 * The MIT License (MIT)
 *
 * Copyright (c) 2019-2026 Igor Zinken - https://www.igorski.nl
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
 import Chords from "@/definitions/chords.json";
 import { tuningToInterval } from "@/utils/interval-util";
 import Pitch from "@/utils/pitch-util";

/**
 * Get the name of the chord described by given intervals
 *
 * @param {number[]} intervals
 * @returns {string|null}
 */
export const getChordByIntervals = intervals => {
     let out = null;
     Object.keys( Chords ).forEach( chordName => {
         if ( JSON.stringify( Chords[ chordName ]) === JSON.stringify( intervals )) {
             out = chordName;
         }
     });
     return out;
 };

/**
 * Whether given chord is a power chord
 *
 * @param {name: string, notes: string[]} chord
 * @returns {boolean}
 */
export const isPowerChord = chord => {
    // TODO being lazy and assuming chord name is correct, we
    // should check the notes for containing a root and fifth only
    const chordName = chord.name.replace( /\s|b|#/g, "" );
    return chordName.length === 2 && chordName.charAt( 1 ) === "5";
};

/**
 * Calculates the closest chord shape for provided root name and start fret in the provided tuning
 * 
 * @param {string[]} tuning of the guitar (see string entry from tunings.json)
 * @param {string} rootNote 
 * @param {number[]} intervals of the chord to shape (entry from chords.json)
 * @param {number?} startFret index of the fret where the shape should be constructed
 * @param {{
 *            thumb: boolean,
 *            beginner: boolean,
 *        }}
 * @returns {number[]}
 */
export const getChordShape = ( tuning, rootNote, intervals, startFret = 0, options = {}) => {
    const { thumb = true, beginner = false } = options;
    const maxSpan = beginner ? 3 : 4; // amount of frets to cross in a single shape

    const rootIndex = Pitch.OCTAVE_SCALE.indexOf( rootNote );
    if ( rootIndex === -1 ) {
        throw new Error( "Invalid root note" );
    }
    const tuningIntervals = tuningToInterval( tuning );
    const targetNotes = new Set( intervals.map( step => ( rootIndex + step ) % 12 ));
    const results = [];

    const minWindow = startFret === 0 ? 1 : startFret;
    const maxWindow = Math.max( 4, startFret + maxSpan + 1 );

    const stringOptions = tuningIntervals.map( openPitch => {
        const options = [ null ];
        if ( startFret === 0 && targetNotes.has( openPitch )) {
            options.push( 0 );
        }
        for ( let fret = minWindow; fret <= maxWindow; fret++ ) {
            if ( targetNotes.has(( openPitch + fret ) % 12 )) {
                options.push( fret );
            }
        }
        return options;
    });

    const lastIndex = tuning.length;

    function search( stringIdx, currentShape ) {
        if ( stringIdx === lastIndex ) {
            if ( isValidChord( tuningIntervals, currentShape, rootIndex, targetNotes, maxSpan, thumb )) {
                results.push([ ...currentShape ]);
            }
            return;
        }
        for ( const fret of stringOptions[ stringIdx ]) {
            currentShape.push( fret );
            search( stringIdx + 1, currentShape );
            currentShape.pop();
        }
    }
    search( 0, [] );

    if ( results.length === 0 ) {
        return null;
    }
    results.sort(( a, b ) => scoreShape( b, startFret ) - scoreShape( a, startFret ));

    return results[ 0 ];
};

export const shapeToString = shape => shape.map( fret => fret !== null ? fret : "X" ).join( "" );

/* internal methods */

/**
 * @param {number[]} tuningIntervals 
 * @param {number[]} shape 
 * @param {number} rootIndex 
 * @param {Set<number>} targetNotes 
 * @param {number} maxSpan 
 * @param {boolean} allowThumb
 * @returns {boolean}
 */
function isValidChord( tuningIntervals, shape, rootIndex, targetNotes, maxSpan, allowThumb ) {
    const activeNotes = [];
    const frettedPositions = []; /* { string: number, fret: number } */
    let hasOpenString = false;

    shape.forEach(( fret, index ) => {
        if ( fret !== null ) {
            activeNotes.push(( tuningIntervals[ index ] + fret ) % 12 );
            if ( fret === 0 ) {
                hasOpenString = true;
            }
            if ( fret > 0 ) {
                frettedPositions.push({ string: index, fret });
            }
        }
    });

    // when targetNotes consists of only two intervals we support diads (e.g. power chords)
    // otherwise the minimum is three notes
    const minRequiredStrings = targetNotes.size === 2 ? 2 : 3;
    if ( activeNotes.length < minRequiredStrings ) {
        return false;
    }
    if ( new Set( activeNotes ).size !== targetNotes.size ) {
        return false;
    }

    // @TODO (?) we consider root to be the lowest sounding note
    // this is fine for most cases, but omits calculating inversions
    const lowestStringIdx = shape.findIndex( f => f !== null );
    const lowestNote = ( tuningIntervals[ lowestStringIdx ] + shape[ lowestStringIdx ]) % 12;
    if ( lowestNote !== rootIndex ) {
        return false;
    }

    // when dealing with power chords on guitar, on the lowest 4 strings
    // we restrict the shape to 3 notes max (root, 5th/interval, and a single octave)
    const isGuitar = tuningIntervals.length >= 6;
    if ( isGuitar && targetNotes.size === 2 && lowestStringIdx <= 3 ) {
        if ( activeNotes.length > 3 ) {
            return false;
        }
    }

    if ( frettedPositions.length > 0 ) {
        const frets = frettedPositions.map( p => p.fret );
        const minFret = Math.min( ...frets );
        const maxFret = Math.max( ...frets );

        const effectiveMin = hasOpenString ? 1 : minFret;
        if ( maxFret - effectiveMin > maxSpan ) {
            return false;
        }
        if ( hasOpenString && maxFret > 4 ) {
            return false;
        }
        if ( !hasEnoughFingers( shape, frettedPositions, minFret, allowThumb )) {
            return false;
        }
    }
    return true;
}

/**
 * Asserts provided shape doesn't exceed the amount of fingers
 * a human would need to fret it
 * 
 * @param {number[]} shape 
 * @param {{ string: number, fret: number }[]} frettedPositions 
 * @param {number} minFret
 * @param {boolean} allowThumb whether to allow thumb-over fingers
 * @returns {boolean}
 */
function hasEnoughFingers( shape, frettedPositions, minFret, allowThumb ) {
    const maxFret = Math.max( ...frettedPositions.map( p => p.fret ));
    const span = maxFret - minFret;

    // prevent thumb-over on Low E from muting an open A string when stretching higher
    const isThumbMuteConflict =
        shape[ 0 ] !== null && shape[ 0 ] > 0 &&
        shape[ 1 ] === 0 &&
        shape[ 2 ] !== null && shape[ 2 ] > shape[ 0 ];

    // 1. standard 4-finger playability (no barre)
    if ( frettedPositions.length <= 4 && !isThumbMuteConflict ) {
        // non-barre 4-fret stretches (span === 4, e.g. fret 11 to 15) are only feasible
        // when at most 3 notes are fretted (not cramped across 4+ strings)
        if ( span >= 4 && frettedPositions.length > 3 ) {
            return false;
        }
        return true;
    }

    // 2. barre playability (where index finger holds all notes at minFret)
    const lowestFretNotes = frettedPositions.filter( p => p.fret === minFret );
    if ( lowestFretNotes.length > 1 ) {
        // Locking the index finger into a barre reduces pinky reach.
        // A 4-fret stretch above a barre (e.g. 468844 or X79(11)97) is considered
        // unplayable, unless we add an Allan Holdsworth mode
        if ( span > 3 ) {
            return false;
        }
        const firstBarre = lowestFretNotes[ 0 ].string;
        const lastBarre  = lowestFretNotes[ lowestFretNotes.length - 1 ].string;

        let validBarre = true;
        for ( let s = firstBarre; s < 6; s++ ) {
            if ( shape[ s ] !== null && shape[ s ] < minFret ) {
                validBarre = false;
                break;
            }
        }

        for ( let s = firstBarre; s <= lastBarre; s++ ) {
            if ( shape[ s ] === null ) {
                validBarre = false;
                break;
            }
        }

        const fingersUsed = 1 + ( frettedPositions.length - lowestFretNotes.length );
        if ( validBarre && fingersUsed <= 4 ) {
            return true;
        }
    }

    // 3. optional thumb-over playability (5 fretted notes, thumb on lowest string, no open strings)
    const hasOpenString = shape.includes( 0 );

    if ( allowThumb && !hasOpenString && frettedPositions.length === 5 && shape[ 0 ] !== null && shape[ 0 ] > 0 ) {
        // Thumb-over grips also lose pinky reach past 3 frets
        if ( span > 3 ) {
            return false;
        }
        const thumbFret = shape[ 0 ];
        const otherFrets = frettedPositions.filter( p => p.string > 0 ).map( p => p.fret );
        if ( Math.min( ...otherFrets ) >= thumbFret ) {
            return true;
        }
    }
    return false;
}

/**
 * Provide a score to a shape to determine its weight against others
 * @param {number[]} shape 
 * @param {number} startFret 
 * @returns {number}
 */
function scoreShape( shape, startFret ) {
    let score = 0;
    const playedFrets = shape.filter( f => f !== null );
    const frettedOnly = playedFrets.filter( f => f > 0 );
    const lowestPlayed = Math.min( ...playedFrets );
    const avgFret = playedFrets.reduce(( a, b ) => a + b, 0 ) / playedFrets.length;

    score -= Math.abs( lowestPlayed - startFret ) * 15;
    score -= Math.abs( avgFret - startFret ) * 5;
    score += playedFrets.length * 10;

    if ( shape[ 0 ] !== null ) {
        score += 8;
    } else if ( shape[ 1 ] !== null ) {
        score += 5;
    }

    // prefer barre chords over 5-finger thumb-over shapes when both exist
    if ( frettedOnly.length === 5 ) {
        const minFret = Math.min( ...frettedOnly );
        const minCount = frettedOnly.filter( f => f === minFret ).length;
        if ( minCount === 1 ) {
            score -= 8;
        }
    }

    // prefer compact hand spans
    if ( frettedOnly.length > 1 ) {
        const span = Math.max( ...frettedOnly ) - Math.min( ...frettedOnly );
        score -= span * 6;
    }

    // shapes with internal muted strings are ranked lower
    let started = false;
    let ended = false;
    for ( let i = 0; i < 6; i++ ) {
        const value = shape[ i ];
        if ( value !== null && !started ) {
            started = true;
        } else if ( value === null && started ) {
            ended = true;
        } else if ( value !== null && ended ) {
            score -= 30;
        }
    }
    return score;
}
