import { describe, it, expect } from "vitest";
import Chords from "@/definitions/chords";
import Tunings from "@/definitions/tunings";
import { getChordShape, shapeToString } from "@/utils/chord-util";

describe( "Chord utility", () => {
    it( "should be able to convert a fretted string shape to a string", () => {
        const shape = [ null, 0, 2, 2, 2, 0 ];
        expect( shapeToString( shape )).toEqual( "X02220" );
    });

    describe( "When calculating shapes for a requested chord", () => {
        const standardTuning = Tunings.find( tuning => tuning.type === "guitar" && tuning.name === "Standard" ).strings;

        function getShapeAsString( root, scale, startFret, options = { thumb: true, beginner: false }) {
            const shape = getChordShape( standardTuning, root, scale, startFret, options );
            return shape ? shapeToString( shape ) : null;
        }
        
        describe( "And using standard tuning", () => {
            it( "Should calculate common open major chords", () => {
                expect( getShapeAsString( "A", Chords.major, 0 )).toEqual( "X02220" );
                expect( getShapeAsString( "B", Chords[ "7" ], 0 )).toEqual( "X21202" );
                expect( getShapeAsString( "C", Chords.major, 0 )).toEqual( "X32010" );
                expect( getShapeAsString( "D", Chords.major, 0 )).toEqual( "XX0232" );
                expect( getShapeAsString( "E", Chords.major, 0 )).toEqual( "022100" );
                expect( getShapeAsString( "G", Chords.major, 0 )).toEqual( "320003" );
            });

            it( "Should calculate common open minor chords", () => {
                expect( getShapeAsString( "A", Chords.minor, 0 )).toEqual( "X02210" );
                expect( getShapeAsString( "D", Chords.minor, 0 )).toEqual( "XX0231" );
                expect( getShapeAsString( "E", Chords.minor, 0 )).toEqual( "022000" );
            });

            it( "Should calculate common open seventh chords", () => {
                expect( getShapeAsString( "A", Chords[ "7" ], 0 )).toEqual( "X02020" );
                expect( getShapeAsString( "D", Chords[ "7" ], 0 )).toEqual( "XX0212" );
                expect( getShapeAsString( "E", Chords[ "7" ], 0 )).toEqual( "020100" );
            });

            it( "Should calculate common open minor seventh chords", () => {
                expect( getShapeAsString( "A", Chords[ "minor 7" ], 0 )).toEqual( "X02010" );
                expect( getShapeAsString( "D", Chords[ "minor 7" ], 0 )).toEqual( "XX0211" );
                expect( getShapeAsString( "E", Chords[ "minor 7" ], 0 )).toEqual( "020000" );
            });

            it( "Should calculate common barre shapes", () => {
                expect( getShapeAsString( "F", Chords.major, 0 )).toEqual( "133211" );
                expect( getShapeAsString( "F#", Chords.major, 2 )).toEqual( "244322" );
                expect( getShapeAsString( "F#", Chords.minor, 2 )).toEqual( "244222" );
                expect( getShapeAsString( "E", Chords.major, 6 )).toEqual( "X79997" );
                expect( getShapeAsString( "E", Chords.minor, 6 )).toEqual( "X79987" );
                expect( getShapeAsString( "F#", Chords[ "7" ], 2 )).toEqual( "242322" ); 
            });

            it( "Should calculate common power chord shapes", () => {
                expect( getShapeAsString( "E", Chords[ "5" ], 0 )).toEqual( "022XXX" );
                expect( getShapeAsString( "E", Chords[ "5" ], 2 )).toEqual( "XX245X" );
                expect( getShapeAsString( "E", Chords[ "5" ], 5 )).toEqual( "XXXX57" );
                expect( getShapeAsString( "E", Chords[ "5" ], 7 )).toEqual( "X799XX" );
            });
        });

        describe( "And using an alternate tuning", () => {
            it( "Should calculate common power chord shapes in drop D tuning", () => {
                const dropDtuning = Tunings.find( tuning => tuning.type === "guitar" && tuning.name === "Drop D" ).strings;

                expect( shapeToString( getChordShape( dropDtuning, "D", Chords[ "5" ], 0 ))).toEqual( "000XXX" );
                expect( shapeToString( getChordShape( dropDtuning, "D", Chords[ "5" ], 5 ))).toEqual( "X577XX" );
                expect( shapeToString( getChordShape( dropDtuning, "E", Chords[ "5" ], 2 ))).toEqual( "222XXX" );
            });

            it( "Should calculate common common open chords in open tunings", () => {
                const openDTuning = Tunings.find( tuning => tuning.type === "guitar" && tuning.name === "Open D" ).strings;

                expect( shapeToString( getChordShape( openDTuning, "D", Chords.major, 0 ))).toEqual( "000000" );
                expect( shapeToString( getChordShape( openDTuning, "D", Chords.minor, 0 ))).toEqual( "000303" );
                expect( shapeToString( getChordShape( openDTuning, "G", Chords.major, 2 ))).toEqual( "555555" );

                const openDmTuning = Tunings.find( tuning => tuning.type === "guitar" && tuning.name === "Open D minor" ).strings;

                expect( shapeToString( getChordShape( openDmTuning, "D", Chords.major, 0 ))).toEqual( "000100" );
                expect( shapeToString( getChordShape( openDmTuning, "D", Chords.minor, 0 ))).toEqual( "000000" );
                expect( shapeToString( getChordShape( openDmTuning, "G", Chords.major, 2 ))).toEqual( "555655" );
            });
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
            expect( getShapeAsString( "E", Chords[ "major add 9" ], 7 )).toEqual( "1211911XX" );
            expect( getShapeAsString( "E", Chords[ "6" ], 5 )).toEqual( "X7969X" );
            
            // and isn't provided to beginners
            expect( getShapeAsString( "E", Chords[ "6" ], 5, { thumb: true, beginner: true } )).toEqual( "X766X7" );
            expect( getShapeAsString( "E", Chords[ "major add 9" ], 7 )).toEqual( "1211911XX" );
        });
    });
});
