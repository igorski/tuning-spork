import { describe, it, expect } from "vitest";
import scales from "@/definitions/scales.json";
import { hasDuplicate } from "@/utils/scale-util";

describe( "Scales", () => {
    it( "should not contain duplicate scales within the definitions list", () => {
        expect( hasDuplicate( Object.values( scales ))).toBe( false );
    });
});