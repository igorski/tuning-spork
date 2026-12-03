/**
 * The MIT License (MIT)
 *
 * Copyright (c) 2026 Igor Zinken - https://www.igorski.nl
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
let inited = false;
let storeRef;

const SCALE_PARAM = "scale";
const KEY_PARAM   = "key";

export const initNavigation = ( storeReference ) => {
    if ( inited ) {
        return;
    }
    // this remains active throughout application lifetime, no need to clean up listeners
    storeRef = storeReference;

    setScaleFromLocation();
    window.addEventListener( "popstate", () => setScaleFromLocation() );

    inited = true;
};

export const navigateToScale = ( scaleName = "", key = "" ) => {
    const url = new URL( window.location );

    if ( key ) {
        url.searchParams.set( KEY_PARAM, key );
    } else {
        url.searchParams.delete( KEY_PARAM );
    }

    if ( scaleName ) {
        url.searchParams.set( SCALE_PARAM, scaleName );
    } else {
        url.searchParams.delete( SCALE_PARAM, scaleName );
    }

    window.history.pushState({}, "", url );

    if ( scaleName || key ) {
        setScaleFromLocation();
    }
};

/* internal methods */

export function setScaleFromLocation( paramString = window.location.search ) {
    const params = new URLSearchParams( paramString );
    
    const scaleName = params.get( SCALE_PARAM ) ?? "";
    const key = params.get( KEY_PARAM ) ?? "E";

    storeRef.commit( "setKey", key );
    
    const scale = storeRef.getters.availableScales.find(({ name }) => name === scaleName );
    if ( scale ) {
        storeRef.commit( "setScaleId", scale.id );
        storeRef.commit( "setScaleName", scaleName );
    } else if ( scaleName ) {
        // if scale name was provided but no scale could be found reset the URL
        window.history.replaceState({}, "", new URL( window.location.origin ));
    }
};