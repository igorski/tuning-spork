import { describe, it, expect } from "vitest";
import scales from "@/definitions/scales.json";
import { hasDuplicate } from "@/utils/interval-util";

describe( "Scales", () => {
    it( "should not contain duplicate scales within the definitions list", () => {
        expect( hasDuplicate( Object.values( scales ).map(({ intervals }) => intervals ))).toBe( false );
    });
});