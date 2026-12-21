import { describe, it, expect } from "vitest";
import tunings from "@/definitions/tunings.json";

describe( "Tunings", () => {
    function hasDuplicate( tuningList ) {
        return !!tuningList.find( strings => {
            const { length } = strings;
            return tuningList.filter( compareTuning => {
                if ( compareTuning.length !== length ) {
                    return false;
                }
                return compareTuning.every(( note, noteIndex ) => strings[ noteIndex ] === note );
            }).length > 1 ;
        }); 
    }

    it( "should be able to detect duplicate tunings", () => {
        expect( hasDuplicate([
            [ "E", "A", "D", "G", "B", "E" ],
            [ "E", "A", "D", "G" ],
            [ "D", "A", "D", "F", "A", "D" ],
            [ "E", "A", "D", "G", "B", "E" ],
        ])).toBe( true );
    });

    it( "should not contain duplicate tunings within the definitions list for guitar", () => {
        const guitarTunings = tunings
            .filter(({ type }) => type === "guitar" )
            .map(({ strings }) => strings );

        expect( hasDuplicate( guitarTunings )).toBe( false );
    });

    it( "should not contain duplicate tunings within the definitions list for bass", () => {
        const bassTunings = tunings
            .filter(({ type }) => type === "bass" )
            .map(({ strings }) => strings );

        expect( hasDuplicate( bassTunings )).toBe( false );
    });

    it( "should not contain duplicate tunings within the definitions list for mandolin", () => {
        const mandolinTunings = tunings
            .filter(({ type }) => type === "mandolin" )
            .map(({ strings }) => strings );

        expect( hasDuplicate( mandolinTunings )).toBe( false );
    });

    it( "should not contain duplicate tunings within the definitions list for ukelele", () => {
        const ukeleleTunings = tunings
            .filter(({ type }) => type === "ukelele" )
            .map(({ strings }) => strings );

        expect( hasDuplicate( ukeleleTunings )).toBe( false );
    });
});