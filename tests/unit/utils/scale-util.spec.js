import { describe, it, expect } from "vitest";
import { hasDuplicate } from "@/utils/scale-util";

describe( "Scale utility", () => {
    describe( "When detecting duplicates within a list of scale definitions", () => {
        const scaleMajor = { intervals: [ 0, 4, 11 ]};
        const scaleMinor = { intervals: [ 0, 3, 10 ]};
        const scaleOther = { intervals: [ 0, 1, 6 ]};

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
                    scaleMajor, scaleMinor, scaleOther, { intervals: [ 0, 3, 10, 11 ]},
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
});