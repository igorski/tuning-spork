/**
 * The MIT License (MIT)
 *
 * Copyright (c) 2019-2026 Igor Zinken - https://www.igorski.nl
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
<template>
    <div
        class="chord-shape"
        :class="{
            [`chord-shape--${tuning.strings.length}`]: true,
        }"
    >
        <div
            class="chord-shape__fretboard"
            :style="{
                height: `${25 * visibleFretRange.length}px`,
            }"
        >
            <div
                v-for="( note, stringIndex ) in strings"
                :key="`string_${stringIndex}`"
                :style="{
                    left: `${stringIndex / strings.length * 100}%`,
                }"
                class="chord-shape__fretboard-string"
            >
                <span class="chord-shape__fretboard-string-note">{{ note }}</span>
                <div
                    v-for="( fret, fretIndex ) in visibleFretRange"
                    :key="fret"
                    class="chord-shape__fretboard-fret-marker"
                    :style="{ top: `{fret / frets * 100}%`}"
                >
                    {{ stringIndex >= firstString && frettedNotes[ stringIndex ] === fret ? fret : fretIndex === 0 && typeof frettedNotes[ stringIndex ] !== "number" ? "x" : "" }}
                </div>
            </div>
            <span
                v-if="shapeName"
                class="chord-shape__name"
            >
                {{ shapeName }}
            </span>
        </div>
    </div>
</template>

<script>
import { mapState } from "vuex";
import { fretRange } from "@/utils/interval-util";

export default {
    props: {
        // the fretted notes in the rendered shape
        frettedNotes: {
            type: Array,
            required: true
        },
        name: {
            type: String,
            default: "",
        },
        // the starting fret position for which the shape was rendered
        firstFret: {
            type: Number,
            required: true,
        },
        firstString: {
            type: Number,
            default: 0,
        },
        visibleFrets: {
            type: Number,
            default: 4,
        }
    },
    computed: {
        ...mapState([
            "tuning",
        ]),
        shapeName() {
            if ( !this.name ) {
                return "";
            }
            return this.name.split( " " ).map( part => part.length > 3 ? part.substr( 0, 3 ) : part ).join( "" );
        },
        strings() {
            return [ ...this.tuning.strings ].reverse();
        },
        visibleFretRange() {
            const filtered = this.frettedNotes.filter( note => note !== null );
            const min = Math.min( ...filtered );
            const max = Math.max( ...filtered ) + 1;
            const range = Math.max( max - min, this.visibleFrets );
            return fretRange( this.firstFret, range );
        },
    },
};
</script>

<style lang="scss" scoped>
@use "@/styles/_variables";
@use "@/styles/_mixins";

$fretMargin: variables.$spacing-small;

@mixin applyWidth( $stringAmount ) {
    min-width: #{$stringAmount * 20px};
}

.chord-shape {
    display: inline-block;
    vertical-align: top;
    text-align: center;
    padding-bottom: variables.$spacing-medium;
    @include applyWidth( 6 );

    &--7 {
        @include applyWidth( 7 );
    }

    &--8 {
        @include applyWidth( 8 );
    }

    &--9 {
        @include applyWidth( 9 );
    }

    &__fretboard {
        position: relative;
        display: block;
        border-right: 1px solid grey;
        border-radius: variables.$spacing-medium;
        background-color: variables.$color-5;
        @include mixins.boxSize();
        @include mixins.noSelect();

        &-string {
            position: absolute;
            font-weight: bold;
            width: 10px;
            height: 100%;
            top: 0;
            border-left: 1px solid grey;

            &:first-of-type {
                border: none;
            }

            &-note {
                position: absolute;
                top: -(variables.$spacing-large);
                font-weight: bold;
                font-size: 80%;
                color: variables.$color-text;
            }
        }

        &-fret-marker {
            display: block;
            width: 20px;
            height: 20px;
            font-size: 90%;
            margin-top: $fretMargin;
            color: variables.$color-text-contrast;
        }
    }

    &__name {
        position: absolute;
        top: #{variables.$chord-shape-height - variables.$spacing-large - variables.$spacing-xsmall};
        right: variables.$spacing-small;
        font-weight: bold;
        font-size: 90%;
        background-color: variables.$color-1;
        color: variables.$color-2;
        border-radius: variables.$spacing-medium;
        padding: variables.$spacing-xxsmall variables.$spacing-small;
    }
}
</style>
