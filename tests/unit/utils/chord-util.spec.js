import { describe, it, expect } from "vitest";
import Chords from "@/definitions/chords";
import Tunings from "@/definitions/tunings";
import { getChordShape, shapeToString, sortChords } from "@/utils/chord-util";

describe( "Chord utility", () => {
    describe( "When calculating shapes for a requested chord", () => {
        const standardTuning = Tunings.find( tuning => tuning.type === "guitar" && tuning.name === "Standard" ).strings;

        function getShapeAsString( root, scale, startFret, options = { thumb: true, beginner: false }) {
            const shape = getChordShape( standardTuning, root, scale, startFret, options );
            return shape ? shapeToString( shape.frettedNotes ) : null;
        }
        
        describe( "And using standard tuning", () => {
            describe( "And calculating open chords", () => {
                it( "Should calculate common major chords", () => {
                    expect( getShapeAsString( "A", Chords.major, 0 )).toEqual( "X02220" );
                    expect( getShapeAsString( "C", Chords.major, 0 )).toEqual( "X32010" );
                    expect( getShapeAsString( "D", Chords.major, 0 )).toEqual( "XX0232" );
                    expect( getShapeAsString( "E", Chords.major, 0 )).toEqual( "022100" );
                    expect( getShapeAsString( "G", Chords.major, 0 )).toEqual( "320003" );
                });

                it( "Should calculate common minor chords", () => {
                    expect( getShapeAsString( "A", Chords.minor, 0 )).toEqual( "X02210" );
                    expect( getShapeAsString( "D", Chords.minor, 0 )).toEqual( "XX0231" );
                    expect( getShapeAsString( "E", Chords.minor, 0 )).toEqual( "022000" );
                });

                it( "Should calculate common seventh chords", () => {
                    expect( getShapeAsString( "A", Chords[ "7" ], 0 )).toEqual( "X02020" );
                    expect( getShapeAsString( "B", Chords[ "7" ], 0 )).toEqual( "X21202" );
                    expect( getShapeAsString( "D", Chords[ "7" ], 0 )).toEqual( "XX0212" );
                    expect( getShapeAsString( "E", Chords[ "7" ], 0 )).toEqual( "020100" );
                });

                it( "Should calculate common major seventh chords", () => {
                    expect( getShapeAsString( "A", Chords[ "major 7" ], 0 )).toEqual( "X02120" );
                    expect( getShapeAsString( "D", Chords[ "major 7" ], 0 )).toEqual( "XX0222" );
                    expect( getShapeAsString( "E", Chords[ "major 7" ], 0 )).toEqual( "021100" );
                });

                it( "Should calculate common minor seventh chords", () => {
                    expect( getShapeAsString( "A", Chords[ "minor 7" ], 0 )).toEqual( "X02010" );
                    expect( getShapeAsString( "D", Chords[ "minor 7" ], 0 )).toEqual( "XX0211" );
                    expect( getShapeAsString( "E", Chords[ "minor 7" ], 0 )).toEqual( "020000" );
                });
            });

            describe( "And calculating barre chords", () => {
                it( "Should calculate common major shapes", () => {
                    // "A" shapes
                    expect( getShapeAsString( "A#", Chords.major, 1 )).toEqual( "X13331" );
                    expect( getShapeAsString( "B", Chords.major, 2 )).toEqual( "X24442" );
                    expect( getShapeAsString( "C", Chords.major, 3 )).toEqual( "X35553" );
                    expect( getShapeAsString( "E", Chords.major, 6 )).toEqual( "X79997" );

                    // "E" shapes
                    expect( getShapeAsString( "F", Chords.major, 1 )).toEqual( "133211" );
                    expect( getShapeAsString( "F#", Chords.major, 2 )).toEqual( "244322" );
                    expect( getShapeAsString( "G", Chords.major, 3 )).toEqual( "355433" );
                });

                it( "Should calculate common minor shapes", () => {
                    // "A" shapes
                    expect( getShapeAsString( "A#", Chords.minor, 1 )).toEqual( "X13321" );
                    expect( getShapeAsString( "B", Chords.minor, 2 )).toEqual( "X24432" );
                    expect( getShapeAsString( "C", Chords.minor, 3 )).toEqual( "X35543" );
                    expect( getShapeAsString( "E", Chords.minor, 6 )).toEqual( "X79987" );

                    // "E" shapes
                    expect( getShapeAsString( "F", Chords.minor, 1 )).toEqual( "133111" );
                    expect( getShapeAsString( "F#", Chords.minor, 2 )).toEqual( "244222" );
                    expect( getShapeAsString( "G", Chords.minor, 3 )).toEqual( "355333" );
                });

                it( "Should calculate common seventh chords", () => {
                    // "A" shapes
                    expect( getShapeAsString( "A#", Chords[ "7" ], 1 )).toEqual( "X13131" );
                    expect( getShapeAsString( "B", Chords[ "7" ], 2 )).toEqual( "X24242" );
                    expect( getShapeAsString( "C", Chords[ "7" ], 3 )).toEqual( "X35353" );
                    expect( getShapeAsString( "E", Chords[ "7" ], 6 )).toEqual( "X79797" );

                    // "E" shapes
                    expect( getShapeAsString( "F", Chords[ "7" ], 1 )).toEqual( "131211" );
                    expect( getShapeAsString( "F#", Chords[ "7" ], 2 )).toEqual( "242322" );
                    expect( getShapeAsString( "G", Chords[ "7" ], 3 )).toEqual( "353433" );
                });

                it( "Should calculate common major seventh chords", () => {
                    // "A" shapes
                    expect( getShapeAsString( "A#", Chords[ "major 7" ], 1 )).toEqual( "X13231" );
                    expect( getShapeAsString( "B", Chords[ "major 7" ], 2 )).toEqual( "X24342" );
                    expect( getShapeAsString( "C", Chords[ "major 7" ], 3 )).toEqual( "X35453" );
                    expect( getShapeAsString( "E", Chords[ "major 7" ], 6 )).toEqual( "X79897" );

                    // "E" shapes
                    expect( getShapeAsString( "F", Chords[ "major 7" ], 1 )).toEqual( "132211" );
                    expect( getShapeAsString( "F#", Chords[ "major 7" ], 2 )).toEqual( "243322" );
                    expect( getShapeAsString( "G", Chords[ "major 7" ], 3 )).toEqual( "354433" );
                });

                it( "Should calculate common minor seventh chords", () => {
                    // "A" shapes
                    expect( getShapeAsString( "A#", Chords[ "minor 7" ], 1 )).toEqual( "X13121" );
                    expect( getShapeAsString( "B", Chords[ "minor 7" ], 2 )).toEqual( "X24232" );
                    expect( getShapeAsString( "C", Chords[ "minor 7" ], 3 )).toEqual( "X35343" );
                    expect( getShapeAsString( "E", Chords[ "minor 7" ], 6 )).toEqual( "X79787" );

                    // "E" shapes
                    expect( getShapeAsString( "F", Chords[ "minor 7" ], 1 )).toEqual( "131111" );
                    expect( getShapeAsString( "F#", Chords[ "minor 7" ], 2 )).toEqual( "242222" );
                    expect( getShapeAsString( "G", Chords[ "minor 7" ], 3 )).toEqual( "353333" );
                });
            });

            it( "Should calculate common power chord shapes", () => {
                expect( getShapeAsString( "E", Chords[ "5" ], 0 )).toEqual( "022XXX" );
                expect( getShapeAsString( "E", Chords[ "5" ], 2 )).toEqual( "XX245X" );
                expect( getShapeAsString( "E", Chords[ "5" ], 5 )).toEqual( "XXXX57" );
                expect( getShapeAsString( "E", Chords[ "5" ], 7 )).toEqual( "X799XX" );
            });

            it( "Should calculate well-known shapes", () => {
                expect( getShapeAsString( "A", Chords[ "major add 9" ], 0 )).toEqual( "X02420" );
                expect( getShapeAsString( "E", Chords[ "7#9" ], 6 )).toEqual( "X7678X" );
            });

            it( "Should omit thumb-over fingering when thumb mode is disabled", () => {
                // assert thumb-over fingering is provided when thumb mode is enabled
                expect( getShapeAsString( "G", Chords[ "6" ], 3 )).toEqual( "35545X" );
                // assert it isn't provided when thumb mode is disabled
                expect( getShapeAsString( "G", Chords[ "6" ], 3, { thumb: false, beginner: false } )).toEqual( "XX5757" );
            });

            it( "Should omit chords with wide stretches when beginner mode is active", () => {
                // assert advanced stretch is provided to non-beginners
                expect( getShapeAsString( "A", Chords[ "major 7 b5" ], 8 )).toEqual( "X1211X911" );
                expect( getShapeAsString( "E", Chords[ "6" ], 5 )).toEqual( "X7969X" );
                expect( getShapeAsString( "G#", Chords[ "suspended" ], 0 )).toEqual( "4411XX" );
                
                // and isn't provided to beginners
                const options = { thumb: true, beginner: true };

                expect( getShapeAsString( "A", Chords[ "major 7 b5" ], 8, options )).toBeNull();
                expect( getShapeAsString( "E", Chords[ "6" ], 5, options )).toEqual( "X766X7" );
                expect( getShapeAsString( "G#", Chords[ "suspended" ], 0, options )).toEqual( "44XX44" );
            });
        });

        describe( "And using an alternate tuning", () => {
            it( "Should calculate common power chord shapes in drop D tuning", () => {
                const dropDtuning = Tunings.find( tuning => tuning.type === "guitar" && tuning.name === "Drop D" ).strings;

                expect( shapeToString( getChordShape( dropDtuning, "D", Chords[ "5" ], 0 ).frettedNotes )).toEqual( "000XXX" );
                expect( shapeToString( getChordShape( dropDtuning, "D", Chords[ "5" ], 5 ).frettedNotes )).toEqual( "X577XX" );
                expect( shapeToString( getChordShape( dropDtuning, "E", Chords[ "5" ], 2 ).frettedNotes )).toEqual( "222XXX" );
            });

            it( "Should calculate common common open chords in open tunings", () => {
                const openDTuning = Tunings.find( tuning => tuning.type === "guitar" && tuning.name === "Open D" ).strings;

                expect( shapeToString( getChordShape( openDTuning, "D", Chords.major, 0 ).frettedNotes )).toEqual( "000000" );
                expect( shapeToString( getChordShape( openDTuning, "D", Chords.minor, 0 ).frettedNotes )).toEqual( "000303" );
                expect( shapeToString( getChordShape( openDTuning, "G", Chords.major, 2 ).frettedNotes )).toEqual( "555555" );

                const openDmTuning = Tunings.find( tuning => tuning.type === "guitar" && tuning.name === "Open D minor" ).strings;

                expect( shapeToString( getChordShape( openDmTuning, "D", Chords.major, 0 ).frettedNotes )).toEqual( "000100" );
                expect( shapeToString( getChordShape( openDmTuning, "D", Chords.minor, 0 ).frettedNotes )).toEqual( "000000" );
                expect( shapeToString( getChordShape( openDmTuning, "G", Chords.major, 2 ).frettedNotes )).toEqual( "555655" );
            });
        });
    });

    it( "should be able to convert a fretted string shape to a string", () => {
        const shape = [ null, 0, 2, 2, 2, 0 ];
        expect( shapeToString( shape )).toEqual( "X02220" );
    });

    it( "should be able to sort by chord type in alphabetical order and by note amount", () => {
        const chords = [
            { name: "D diminished", intervals: Chords.diminished },
            { name: "D major", intervals: Chords.major },
            { name: "D 13", intervals: Chords[ "13" ]},
            { name: "D minor", intervals: Chords.minor },
        ];

        expect( sortChords( chords )).toEqual([
            { name: "D major", intervals: Chords.major },
            { name: "D minor", intervals: Chords.minor },
            { name: "D 13", intervals: Chords[ "13" ]},
            { name: "D diminished", intervals: Chords.diminished },
        ]);
    });
});
