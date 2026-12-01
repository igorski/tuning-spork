import { describe, it, expect } from "vitest";
import { APP_MODES, VIEW_OPTIONS } from "@/definitions/types";
import store, { createState } from "@/store";

const { getters, mutations } = store;

describe( "Vuex store", () => {
    describe( "getters", () => {
        it( "should be able to determine whether the current app mode is the Scale Viewer-mode", () => {
            expect( getters.isScaleViewer( createState({ appMode: APP_MODES.NAME_MY_CHORD }))).toBe( false );
            expect( getters.isScaleViewer( createState({ appMode: APP_MODES.SCALE_VIEWER }))).toBe( true );
        });

        it( "should be able to determine whether the current app mode is the Name My Chord-mode", () => {
            expect( getters.isNameMyChord( createState({ appMode: APP_MODES.NAME_MY_CHORD }))).toBe( true );
            expect( getters.isNameMyChord( createState({ appMode: APP_MODES.SCALE_VIEWER }))).toBe( false );
        });

        describe( "when retrieving the current view option", () => {
            it.each(
                [ VIEW_OPTIONS.FRETS, VIEW_OPTIONS.NOTES, VIEW_OPTIONS.DEGREES ]
            )( `should return support option "%s" (when set) in the Scale Viewer-mode`, viewOption => {
                expect(
                    getters.viewOption( createState({ appMode: APP_MODES.SCALE_VIEWER, viewOption }))
                ).toEqual( viewOption );
            });

            it.each(
                [ VIEW_OPTIONS.FRETS, VIEW_OPTIONS.NOTES ]
            )( `should return support option "%s" (when set) in the Name My Chord-mode`, viewOption => {
                expect(
                    getters.viewOption( createState({ appMode: APP_MODES.NAME_MY_CHORD, viewOption }))
                ).toEqual( viewOption );
            });

            it( `should fall back to "notes" when the previously configured option was "degrees" in Name My Chord-mode`, () => {
                expect(
                    getters.viewOption( createState({ appMode: APP_MODES.NAME_MY_CHORD, viewOption: VIEW_OPTIONS.DEGREES }))
                ).toEqual( VIEW_OPTIONS.NOTES );
            });
        });

        it( "should be able to translate a scale's note intervals to notes corresponding to the selected key", () => {
            const state = createState({ scaleId: "minor", key: "C" });

            expect( getters.availableScaleNotes( state )).toEqual([
                "C", "D", "D#", "F", "G", "G#", "A#"
            ]);
        });

        it( "should be able to format the chosen key and scale using the scale name instead of id", () => {
            const state = createState({ scaleId: "minor", key: "C", scaleName: "aeolian" });

            expect( getters.scaleName( state )).toEqual( "C Aeolian" );
        });

        describe( "when retrieving the alternate names for a scale", () => {
            it( "should be able to retrieve a formatted version of the names provided in the names list", () => {
                const state = createState({ scaleId: "blues major", scaleName: "blues major" });
                
                expect( getters.scaleAltNames( state )).toEqual( "Ritusen / Scottish Pentatonic" );
            });

            it( "should be able to retrieve a formatted version of the other names when the selected name is one of the alternate names", () => {
                const state = createState({ scaleId: "blues major", scaleName: "ritusen" });
                
                expect( getters.scaleAltNames( state )).toEqual( "Blues Major / Scottish Pentatonic" );
            });
        });
    });

    describe( "mutations", () => {
        it( "should be able to set the selected scale by its identifying key", () => {
            const state = createState({ scaleId: "major" });

            mutations.setScaleId( state, "minor" );

            expect( state.scaleId ).toEqual( "minor" );
        });

        it( "should be able to set the selected scale by one of its names", () => {
            const state = createState({ scaleName: "major" });

            mutations.setScaleName( state, "ionian" );

            expect( state.scaleName ).toEqual( "ionian" );
        });
    });
});