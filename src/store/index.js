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
import Scales from "@/definitions/scales.json";
import Tunings from "@/definitions/tunings.json";
import { APP_MODES, INSTRUMENT_TYPES, VIEW_OPTIONS } from "@/definitions/types";
import { store, retrieve } from "@/utils/storage-util";
import { getChordShape } from "@/utils/chord-util";
import { ucFirst } from "@/utils/string-util";

// reverse the string order
const TUNINGS = Tunings.filter( t => ({ ...t, strings: t.strings.reverse() }));

// the frets from which we will start calculating our chords (0 = open chord)
const STARTING_FRETS = [ 0, 1, 2, 4, 6, 8, 10 ];

const STORED_SETTINGS = "Settings"; 

/* internal methods */

const getTunings = state => {
    switch ( state.instrumentType ) {
        default:
        case INSTRUMENT_TYPES.GUITAR:
            return TUNINGS.filter( t => t.type === "guitar" );
        case INSTRUMENT_TYPES.BASS:
            return TUNINGS.filter( t => t.type === "bass" );
        case INSTRUMENT_TYPES.UKELELE:
            return TUNINGS.filter( t => t.type === "ukelele" );
        case INSTRUMENT_TYPES.MANDOLIN:
            return TUNINGS.filter( t => t.type === "mandolin" );
    }
};

const standardTuningForInstrument = ( instrumentType, optStringAmount = 0 ) => {
    return cloneTuning( TUNINGS.find( tuning => {
        if ( tuning.type !== instrumentType || tuning.name.trim().slice( 0, 8 ).toLowerCase() !== "standard" ) {
            return false;
        }
        return optStringAmount > 0 ? tuning.strings.length === optStringAmount : tuning;
    }));
};

export const createState = ( partialState = {}) => ({
    appMode: APP_MODES.SCALE_VIEWER,
    configurationOpened: false,
    scaleSelectorOpened: false,
    notes: [ "A", "A#", "B", "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#" ],
    scales: Scales,
    instrumentType: INSTRUMENT_TYPES.GUITAR,
    tuning: standardTuningForInstrument( "guitar", 6 ), // start as six string
    key: "E", // none more guitar friendly
    scaleId: "major", // is key of entry in Scales map
    scaleName: "major", // equals scaleId for scales with unique names or is one of the entries in the names list
    viewOption: VIEW_OPTIONS.FRETS,
    fretAmount: 13,
    startFret: 0,
    settings: {
        thumb: true,
        beginner: false,
        chordOptions: {
            power: false,
            basic: true,
            extended: false,
        },
    },
    chord: [], // chord visualised by "Name my chord"-mode
    selectedChord: null, // chord object to be shown in overlay
    windowSize: {
        width: window.innerWidth,
        height: window.innerHeight
    },
    ...partialState,
})

export default {
    state: createState(),
    getters: {
        isMobile( state ) {
            return state.windowSize.width <= 685; // see _variables.scss
        },
        isScaleViewer( state ) {
            return state.appMode === APP_MODES.SCALE_VIEWER;
        },
        isNameMyChord( state ) {
            return state.appMode === APP_MODES.NAME_MY_CHORD;
        },
        availableStringAmountsForCurrentInstrument( state ) {
            return getTunings( state ).reduce(( acc, tuning ) => {
                if ( !acc.includes( tuning.strings.length )) {
                    acc.push( tuning.strings.length );
                }
                return acc;
            }, []);
        },
        availableTuningsForCurrentStringAmount( state ) {
            const currentStringAmount = state.tuning.strings.length;
            return getTunings( state ).filter( tuning => tuning.strings.length === currentStringAmount );
        },
        availableScales( state ) {
            // every scale that is known under multiple names
            // is duplicated under each alternate name
            // this makes it easier to search for specific entries
            let internalValueId = -1;
            return Object.entries( state.scales ).reduce(( acc, [ value, data ]) => {
                if ( Array.isArray( data.names )) {
                    for( const name of data.names ) {
                        acc.push({ text: ucFirst( name ), value: ++internalValueId, name, id: value });
                    }
                }
                acc.push({ text: ucFirst( value ), value: ++internalValueId, name: value, id: value });
                return acc;
            }, []).sort(( a, b ) => a.text > b.text ? 1 : -1 );
        },
        availableScaleNotes( state ) {
            // get all notes for the chosen scale in the chosen key
            const notes = [];
            const scale = Scales[ state.scaleId ];
            const rootNoteIndex = state.notes.indexOf( state.key );
            scale.intervals.forEach( semitone => {
                notes.push( state.notes[( rootNoteIndex + semitone ) % state.notes.length ]);
            });
            return notes;
        },
        availableScaleChords( state, getters ) {
            const { intervals } = Scales[ state.scaleId ];
            const out = [];

            // compare for each available note in the scale
            // whether all known Chords have notes that fit with the scale

            const scaleNotes = getters.availableScaleNotes;
            const tuning = [ ...state.tuning.strings ].reverse()

            for ( let noteIndex = 0; noteIndex < intervals.length; ++noteIndex ) {
                const note = scaleNotes[ noteIndex ];
                const noteChords = [];
                Object.keys( Chords ).forEach( chordName => {
                    const semitones = Chords[ chordName ];

                    // ignore chords that contain more notes than we can
                    // fret (e.g. when visualizing for ukelele / bass)
                    if ( semitones.length > getters.availableStringAmountsForCurrentInstrument ) {
                        return;
                    }
                    const chordNotes = [];

                    // collect all notes for the chord
                    semitones.forEach( semitone => {
                        const chordNoteIndex = state.notes.indexOf( note );
                        chordNotes.push( state.notes[( chordNoteIndex + semitone ) % state.notes.length ])
                    });

                    for ( let i = 0; i < chordNotes.length; ++i ) {
                        if ( !scaleNotes.includes( chordNotes[ i ])) {
                            return;
                        }
                    }
                    const { thumb, beginner } = state.settings;
                    noteChords.push({
                        name: `${note} ${chordName}`,
                        intervals: semitones,
                        notes: chordNotes,
                        shapes: STARTING_FRETS.reduce(( acc, fret ) => {
                            const shape = getChordShape(
                                tuning, note, semitones, fret, { thumb, beginner }
                            );
                            if ( shape ) {
                                const shapeId = shape.frettedNotes.join( "|" );
                                if ( acc.find( compare => compare.frettedNotes.join( "|" ) === shapeId )) {
                                    return acc; // omit duplicates
                                }
                                acc.push( shape );
                            }
                            return acc;
                        }, [])
                    });
                });
                // sort chords by ascending name and note amounts
                noteChords
                    .sort(( a, b ) => a.name < b.name ? 1 : -1 )
                    .sort(( a, b ) => a.intervals.length > b.intervals.length ? 1 : -1 );
                
                out.push( ...noteChords );
            }
            return out;
        },
        scaleName( state ) {
            return `${state.key} ${ucFirst( state.scaleName )}`;
        },
        scaleAltNames( state ) {
            const scale = Scales[ state.scaleId ];
            if ( !Array.isArray( scale.names )) {
                return null;
            }
            return [ state.scaleId, ...scale.names ]
                .filter( name => name !== state.scaleName )
                .map( ucFirst ).join( " / " );
        },
        viewOption( state ) {
            const option = state.viewOption;
            if ( state.appMode === APP_MODES.NAME_MY_CHORD && option === VIEW_OPTIONS.DEGREES ) {
                return VIEW_OPTIONS.NOTES;
            }
            return option;
        },
    },
    mutations: {
        setAppMode( state, mode ) {
            state.appMode = mode;
        },
        setInstrumentType( state, type ) {
            if ( state.instrumentType !== type ) {
                state.instrumentType = type;
                state.tuning = standardTuningForInstrument( type );
                state.chord.length = 0;
            }
        },
        setKey( state, key ) {
            state.key = key;
        },
        setScaleId( state, scaleId ) {
            state.scaleId = scaleId;
        },
        setScaleName( state, name ) {
            state.scaleName = name;
        },
        setSelectedChord( state, chord ) {
            state.selectedChord = chord;
        },
        tuneString( state, { index, note }) {
            state.tuning.strings[ index ] = note;
        },
        setTuning( state, tuning ) {
            state.tuning = cloneTuning( tuning );
        },
        setStandardTuningForStringAmount( state, amount ) {
            state.tuning = standardTuningForInstrument( state.instrumentType, amount );
        },
        setViewOption( state, type ) {
            state.viewOption = type;
        },
        setFretAmount( state, amount ) {
            state.fretAmount = amount;
        },
        setStartFret( state, fret ) {
            state.startFret = fret;
        },
        setChordStringFretIndex( state, { index, value }) {
            const chord = [ ...state.chord ];
            chord[ index ] = value;

            state.chord = chord;
        },
        setChordOption( state, { option, value }) {
            if ( /power|basic|extended/.test( option )) {
                state.settings.chordOptions[ option ] = value;
            }
        },
        setSetting( state, { setting, value }) {
            if ( /thumb|beginner/.test( setting )) {
                state.settings[ setting ] = value;
            }
        },
        setConfigurationOpened( state, opened ) {
            state.configurationOpened = opened;
        },
        setScaleSelectorOpened( state, opened ) {
            state.scaleSelectorOpened = opened;
        },
        setWindowSize( state, { width, height }) {
            state.windowSize = { width, height };
        },
    },
    actions: {
        storeSettings({ state }) {
            try {
                store( STORED_SETTINGS, JSON.stringify( state.settings ));
            } catch {}
        },
        restoreSettings({ commit }) {
            const settings = retrieve( STORED_SETTINGS, "{}" );
            try {
                const parsed = JSON.parse( settings );
                for ( const setting of [ "thumb", "beginner" ]) {
                    if ( typeof parsed[ setting ] !== "undefined" ) {
                        commit( "setSetting", { setting, value: parsed[ setting ] });
                    }
                }
                if ( !!parsed.chordOptions ) {
                    Object.entries( parsed.chordOptions ).forEach(([ option, value ]) => {
                        commit( "setChordOption", { option, value });
                    });
                }
            } catch {}
        },
    },
};

/**
 * clone tuning prior to setting it, this allows us to
 * make changes to a tuning in memory, yet switch go
 * back to the original tuning
 */
function cloneTuning( tuning ) {
    return { ...tuning, strings: tuning.strings.concat() };
}
