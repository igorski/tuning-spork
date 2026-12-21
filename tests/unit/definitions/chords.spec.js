import { describe, it, expect } from "vitest";
import chords from "@/definitions/chords.json";
import { hasDuplicate } from "@/utils/interval-util";

describe( "Chords", () => {
    it( "should not contain duplicate chords within the definitions list", () => {
        expect( hasDuplicate( Object.values( chords ))).toBe( false );
    });
});