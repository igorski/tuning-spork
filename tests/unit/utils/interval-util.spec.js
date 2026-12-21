import { describe, it, expect } from "vitest";
import { hasDuplicate, intervalsToNotes, notesToIntervals, tuningToInterval } from "@/utils/interval-util";

describe( "Interval utility", () => {
    it( "should be able to convert a list of intervals to a list of notes", () => {
        const intervals = [ 0, 2, 3, 5, 7, 8, 10 ];
        expect( intervalsToNotes( intervals )).toEqual([
            "C", "D", "D#", "F", "G", "G#", "A#"
        ]);
    });

    it( "should be able to convert a list of intervals to a list of notes, when providing a custom root note", () => {
        const intervals = [ 0, 2, 4, 5, 7, 9, 11 ];
        expect( intervalsToNotes( intervals, "E" )).toEqual([
            "E", "F#", "G#", "A", "B", "C#", "D#"
        ]);
    });

    it( "should be able to convert a list of notes to a list of intervals, relative to the first note", () => {
        const notes = [ "E", "F#", "G#", "A", "B", "C#", "D#" ];
        expect( notesToIntervals( notes )).toEqual([ 0, 2, 4, 5, 7, 9, 11 ]);
    });

    describe( "When detecting duplicates within a list of scale definitions", () => {
        const scaleMajor = [ 0, 4, 11 ];
        const scaleMinor = [ 0, 3, 10 ];
        const scaleOther = [ 0, 1, 6 ];

        it( "should return false when the list contains no duplicates", () => {
            expect(
                hasDuplicate([
                    scaleMajor, scaleMinor, scaleOther,
                ])
            ).toBe( false );
        });

        it( "should return false when the list contains scales that contain the notes of others", () => {
            expect(
                hasDuplicate([
                    scaleMajor, scaleMinor, scaleOther, [ 0, 3, 10, 11 ],
                ])
            ).toBe( false );
        });

        it( "should return true when the list contains literal scale duplicates", () => {
            expect(
                hasDuplicate([
                    scaleMajor, scaleMinor, scaleOther, scaleMajor,
                ])
            ).toBe( true );
        });
    });

    it( "should be able to convert a string tuning into a list of intervals, relative to C", () => {
        const tuning = [ "E", "A", "D", "G", "B", "E" ];
        expect( tuningToInterval( tuning )).toEqual([ 4, 9, 2, 7, 11, 4 ]);
    });
});
