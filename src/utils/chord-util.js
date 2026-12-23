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

 const shapeCache = new Map(); /* <String, Object> */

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
 * Sorts chords by ascending name and note amounts
 */
export const sortChords = chordList => {
    return chordList
        .sort(( a, b ) => a.name < b.name ? 1 : -1 )
        .sort(( a, b ) => a.intervals.length > b.intervals.length ? 1 : -1 );
};

/**
 * Calculates the closest chord shape for provided root note and start fret in the provided tuning
 * 
 * @param {string[]} tuning of the guitar (see strings entry from tunings.json)
 * @param {string} rootNote 
 * @param {number[]} intervals of the chord to shape (entry from chords.json)
 * @param {number?} startFret index of the fret from where the shape should be constructed, this
 *                  is used as a starting point, a fitting shape can be found only at a higher fret
 * @param {{ thumb: boolean, beginner: boolean }} options to acommodate for more comfortable shapes with less stretches
 * 
 * @returns {{
 *     frettedNotes: number[],
 *     firstFret: number,
 *     firstString: string,
 * } | null}
 */
export const getChordShape = ( tuning, rootNote, intervals, startFret = 0, options = { thumb: true, beginner: false }) => {
    // use cache to prevent repeated calculations
    
    const requestId = `[${tuning.join( "," )}]_${rootNote}_[${intervals.join( "," )}]_fr${startFret}_${JSON.stringify(options)}`;
    if ( shapeCache.has( requestId )) {
        return shapeCache.get( requestId );
    }

    if ( tuning.length > 6 ) {
        options.thumb = false; // neck is too wide to use thumb-over grip
    }
    const maxSpan = options.beginner ? 3 : 4; // amount of frets to cross in a single shape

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
            if ( isValidChord( tuningIntervals, currentShape, rootIndex, targetNotes, maxSpan, options )) {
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
    results.sort(( a, b ) => scoreShape( tuningIntervals, b, startFret ) - scoreShape( tuningIntervals, a, startFret ));

    const frettedNotes = results[ 0 ];
    const shape = {
        frettedNotes,
        firstFret: Math.min( ...frettedNotes.filter( fret => fret !== null )),
        firstString: frettedNotes.reduce(( acc, fret, idx ) => fret !== null && acc === -1 ? idx : acc, -1 ),
    };
    shapeCache.set( requestId, shape );

    return shape;
};

export const shapeToString = shape => shape.map( fret => fret !== null ? fret : "X" ).join( "" );

/* internal methods */

/**
 * @param {number[]} tuningIntervals 
 * @param {number[]} shape 
 * @param {number} rootIndex 
 * @param {Set<number>} targetNotes 
 * @param {number} maxSpan 
 * @param {{ thumb: boolean, beginner: boolean }} options
 * @returns {boolean}
 */
function isValidChord( tuningIntervals, shape, rootIndex, targetNotes, maxSpan, options ) {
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
        if ( !canBeFretted( tuningIntervals, shape, frettedPositions, minFret, options )) {
            return false;
        }
    }
    return true;
}

/**
 * Asserts provided shape can be fretted by the average human
 * 
 * @param {string[]} tuningIntervals
 * @param {number[]} shape 
 * @param {{ string: number, fret: number }[]} frettedPositions 
 * @param {number} minFret
 * @param {{
 *            thumb: boolean,
 *            beginner: boolean,
 *        }} options
 * @returns {boolean}
 */
function canBeFretted( tuningIntervals, shape, frettedPositions, minFret, options ) {
    const maxFret = Math.max( ...frettedPositions.map( p => p.fret ));
    const span = maxFret - minFret;
    const hasOpenString = shape.includes( 0 );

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

        // beginners may find a 4-fret span using all 4 fingers too difficult
        // unless it's a compact 3-fret span (e.g. X7665X or XX2434)
        
        if ( options.beginner && /* frettedPositions.length === 4 && */ span >= 3 ) {
            return false;
        }

        if ( hasOpenString ) {
            // using all 4 fingers across a 4-fret span (e.g. X21402) leaves
            // no arch to keep an open string ringing clearly
            if ( frettedPositions.length === 4 && span >= 3 ) {
                return false;
            }

            const firstFretted = frettedPositions[ 0 ].string;
            const lastFretted = frettedPositions[ frettedPositions.length - 1 ].string;
            const hasTrappedOpen = shape.slice( firstFretted + 1, lastFretted ).includes( 0 );

            if ( hasTrappedOpen ) {
                const lowestFretCount = frettedPositions.filter( p => p.fret === minFret ).length;
                if ( lowestFretCount > 1 && frettedPositions.length >= 4 && span >= 2 ) {
                    return false; // index finger barring minFret mutes inner open strings
                }
                // stretching 3+ frets (e.g., fret 2 to 4) collapses finger arch, which makes it
                // nearly impossible to keep an open string ringing cleanly between fretted strings
            
                if ( span >= 2 && minFret >= 2 ) {
                    return false;
                }
            }
        }
        return true;
    }

    // 2. barre playability (where index finger holds all notes at minFret)
    const lowestFretNotes = frettedPositions.filter( p => p.fret === minFret );
    if ( lowestFretNotes.length > 1 ) {
        // locking the index finger into a barre reduces pinky reach, so a 4-fret stretch above
        // a barre (e.g. 468844 or X79(11)97) is considered unplayable (...unless we add an Allan Holdsworth mode)
        if ( span > 3 ) {
            return false;
        }
        const firstBarre = lowestFretNotes[ 0 ].string;
        const lastBarre  = lowestFretNotes[ lowestFretNotes.length - 1 ].string;

        // reaching over a middle-string barre to fret a lower bass string is considered impossible
        // (blocks split-barre shapes like 522255 where index bars 222 while ring reaches 5 on Low E)
        const hasLowerFrettedBass = frettedPositions.some( p => p.string < firstBarre );
        if ( hasLowerFrettedBass ) {
            return false;
        }

        let validBarre = true;
        for ( let s = firstBarre; s < tuningIntervals.length; s++ ) {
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

    if ( options.thumb && !hasOpenString && frettedPositions.length === 5 && shape[ 0 ] !== null && shape[ 0 ] > 0 ) {
        // thumb-over grips also lose pinky reach past 3 frets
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
 * 
 * @param {number[]} tuningIntervals 
 * @param {number[]} shape 
 * @param {number} startFret 
 * @returns {number}
 */
function scoreShape( tuningIntervals, shape, startFret ) {
    let score = 0;
    const playedFrets = shape.filter( f => f !== null );
    const frettedOnly = playedFrets.filter( f => f > 0 );

    // use the lowest fretted note for anchor comparison so open-string fragments (e.g X20XX2)
    // don't unfairly outscore full 2nd-fret barre chords (e.g X24432 or 244222)
    const anchorFret = frettedOnly.length > 0 ? Math.min( ...frettedOnly ) : 0;
    const avgFret = playedFrets.reduce(( a, b ) => a + b, 0 ) / playedFrets.length;

    score -= Math.abs( anchorFret - startFret ) * 12;
    score -= Math.abs( avgFret - startFret ) * 4;
    score += playedFrets.length * 12;

    // prefer fewer fretted fingers when string count is equal (e.g. Esus2 024400 over 022402)
    score -= frettedOnly.length * 3;

    if ( shape[ 0 ] !== null ) {
        score += 8;
    } else if ( shape[ 1 ] !== null ) {
        score += 5;
    }
    if ( frettedOnly.length === 5 ) {
        const minFret  = Math.min( ...frettedOnly );
        const minCount = frettedOnly.filter( f => f === minFret ).length;
        if ( minCount === 1 ) {
            score -= 8;
        }
    }

    if ( frettedOnly.length > 1 ) {
        const span = Math.max( ...frettedOnly ) - Math.min( ...frettedOnly );
        score -= span * 6;
    }

    // internal muted strings are considered bad (e.g. X20XX2 which has two dead inner strings)
    const firstPlayed = shape.findIndex( f => f !== null );
    let lastPlayed = -1;
    for ( let i = tuningIntervals.length - 1; i >= 0; i-- ) {
        if ( shape[ i ] !== null ) {
            lastPlayed = i;
            break;
        }
    }
    for ( let i = firstPlayed + 1; i < lastPlayed; i++ ) {
        if ( shape[ i ] === null ) {
            score -= 45;
        }
    }
    return score;
}
