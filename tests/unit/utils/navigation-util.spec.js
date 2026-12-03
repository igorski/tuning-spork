import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createMockStore } from "../__mocks";
import { initNavigation, setScaleFromLocation } from "@/utils/navigation-util";

describe( "Navigation utility", () => {
    const store = createMockStore();

    beforeAll(() => {
        store.getters.availableScales = [
            { id: "a", name: "aeolian" },
            { id: "b", name: "phrygian dominant" },
        ];
        initNavigation( store );
    });

    afterEach(() => {
        vi.resetAllMocks();
    });

    describe( "when setting the scale from the location params", () => {
        const replaceSpy = vi.spyOn( globalThis.window.history, "replaceState" );

        it( "should set the key", () => {
            setScaleFromLocation( "?key=C&scale=aeolian" );

            expect( store.commit ).toHaveBeenCalledWith( "setKey", "C" );
        });

        it( "should set the scale id", () => {
            setScaleFromLocation( "?key=C&scale=aeolian" );

            expect( store.commit ).toHaveBeenCalledWith( "setScaleId", "a" );
        });

        it( "should set the scale name", () => {
            setScaleFromLocation( "?key=C&scale=aeolian" );

            expect( store.commit ).toHaveBeenCalledWith( "setScaleName", "aeolian" );
        });

        it( "should set the scale id and name for multi-word scales", () => {
            setScaleFromLocation( "?key=F&scale=phrygian+dominant" );

            expect( store.commit ).toHaveBeenCalledWith( "setScaleId", "b" );
            expect( store.commit ).toHaveBeenCalledWith( "setScaleName", "phrygian dominant" );
        });

        it( "should not update the history state when a valid scale and key were provided", () => {
            setScaleFromLocation( "?key=F&scale=aeolian" );

            expect( replaceSpy ).not.toHaveBeenCalled();
        });

        it( "should set the default key of E when key isn't provided", () => {
            setScaleFromLocation( "?scale=aeolian" );

            expect( store.commit ).toHaveBeenCalledWith( "setKey", "E" );
        });

        it( "should replace the state when the requested scale could not be found", () => {
            setScaleFromLocation( "?key=C&scale=non-existent" );

            expect( replaceSpy ).toHaveBeenCalled();
        });
    });
});