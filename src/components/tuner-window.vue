/**
 * The MIT License (MIT)
 *
 * Copyright (c) 2021-2026 Igor Zinken - https://www.igorski.nl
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
    <div class="tuner">
        <h2 class="tuner__title">Tuner</h2>
        <button
            type="button"
            class="close-button"
            @click="close()"
            data-event-tuner-closed
        >&#x2715;</button>
        <div class="content">
            <p>
                Step 1: select an audio input<br />(such as your device's microphone):
            </p>
            <div class="tuner__input-selection">
                <model-select
                    v-model="selectedInput"
                    :options="availableInputs"
                    :disabled="!inputs.length"
                    class="truncate"
                />
            </div>
            <div class="tuner__ui">
                <div class="tuner__pitch__note">{{ note }}{{ octave }}</div>
                <div class="tuner__pitch">
                    <div
                        v-tooltip="'Pitch accuracy indicator. Green indicates note is in tune.'"
                        class="tuner__pitch__pointer"
                        :style="{ left: pointer.pos }"
                        :class="pointer.class"
                    ></div>
                    <div class="tuner__decoration"></div>
                </div>
            </div>
            <p>
                Step 2: activate the input and start tuning
            </p>
            <button
                type="button"
                class="button"
                :class = "{
                    'button--active': listening,
                }"
                :disabled="!inputSelected"
                data-event-tuner-listen-toggled
                @click="toggleListen( !listening )"
            >{{ listening ? 'Stop' : 'Listen' }}</button>
        </div>
    </div>
</template>

<script>
import { ModelSelect } from "vue-search-select";
import { getAudioContext, createPitchAnalyser } from "@/utils/audio-util";
import { detectPitch, getPitchByFrequency } from "@/utils/pitch-util";
import { store, retrieve } from "@/utils/storage-util";

const STORED_INPUT = "TunerInput";
const THRESHOLD = 5; // threshold in cents a note can be sharp/flat but considered "in tune"

export default {
    emits: [ "close" ],
    components: {
        ModelSelect
    },
    data: () => ({
        inputs: [],
        selectedInput: -1,
        note: "",
        octave: 0,
        listening: false,
        pointer: {
            pos: "50%",
            class: "tuned"
        }
    }),
    computed: {
        availableInputs() {
            return this.inputs
                .map(( input, index ) => ({ text: input.label, value: index }));
        },
        inputSelected() {
            return this.availableInputs.length > 0 && this.selectedInput >= 0;
        },
    },
    watch: {
        selectedInput( index ) {
            const device = this.inputs[ index ];
            if ( device && retrieve( STORED_INPUT ) !== device.deviceId ) {
                store( STORED_INPUT, device.deviceId );
            }
        },
    },
    async created() {
        this.keyHandler = ( e ) => {
            if ( e.key === "Escape" ) {
                this.close();
            }
        };
        window.addEventListener( "keyup", this.keyHandler );

        try {
            // by requesting getUserMedia we trigger permission window
            await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
            // once we have permission, we immediately request the available audio inputs
            const devices = await navigator.mediaDevices.enumerateDevices();
            this.inputs = devices.filter(({ kind }) => kind === "audioinput" );

            let selectInput = -1;

            // in case a previous session selected an input device, reselect
            // it when it is still available

            const savedDeviceId = retrieve( STORED_INPUT, -1 );
            if ( savedDeviceId ) {
                const index = this.inputs.findIndex(({ deviceId }) => deviceId === savedDeviceId );
                if ( index > -1 ) {
                    selectInput = index;
                }
            }

            // no saved input, use the default device instead

            if ( selectInput === -1 ) {
                selectInput = devices.findIndex(({ deviceId }) => deviceId === "default" ) ?? 0;
            }
            this.selectedInput = selectInput;
        } catch ( error ) {
            this.handleError( error );
        }
    },
    beforeUnmount() {
        this.unlisten();
        window.removeEventListener( "keyup", this.keyHandler );
    },
    methods: {
        async toggleListen( enabled ) {
            if ( this.listening === enabled ) {
                return;
            }
            if ( !enabled ) {
                return this.unlisten();
            }
            this.stream = await navigator.mediaDevices.getUserMedia({
                audio: { deviceId : this.inputs[ this.selectedInput ].deviceId }
            });
            const audioContext = getAudioContext();
            const node = audioContext.createMediaStreamSource( this.stream );
            this.pitchAnalyser = createPitchAnalyser( node, audioContext );

            this.updateFn = this.update.bind( this );
            this.updateFn();

            this.listening = enabled;
        },
        unlisten() {
            window.cancelAnimationFrame( this.raf );
            this.pitchAnalyser?.disconnect();
            for ( const track of ( this.stream?.getAudioTracks() || [] )) {
                track.stop();
            }
            this.listening = false;
        },
        update() {
            const frequency = detectPitch( this.pitchAnalyser, getAudioContext() );
            if ( frequency ) {
                const pitch = getPitchByFrequency( frequency );

                this.note   = pitch.note;
                this.octave = pitch.octave;

                this.pointer.pos   = `${50 + pitch.cents}%`;
                this.pointer.class = pitch.cents <= THRESHOLD && pitch.cents >= -THRESHOLD ? "tuned" : "off";
            }
            this.raf = window.requestAnimationFrame( this.updateFn );
        },
        handleError( error ) {
            console.error( error );
        },
        close() {
            this.$emit( "close" );
        },
    },
};
</script>

<style lang="scss" scoped>
@use "@/styles/_variables";
@use "@/styles/_mixins";

@use "sass:math";

.tuner {
    @include mixins.overlay( 380px, 390px );
    @include mixins.mobile() {
        width: 100%;
        height: 100%;
    }

    & {
        text-align: center;
    }

    &__title {
        margin: variables.$spacing-medium 0 0;
        color: #fff;
    }

    &__input-selection {
        width: 260px;
        margin: 0 auto;
    }

    .content {
        padding-top: 0;
    }

    .close-button {
        top: #{variables.$spacing-medium + variables.$spacing-small};
    }

    &__ui {
        width: fit-content;
        padding: variables.$spacing-medium variables.$spacing-large;
        background-color: variables.$color-1;
        border: 1px solid variables.$color-3;
        border-radius: variables.$spacing-small;
        margin: variables.$spacing-medium auto;
    }

    &__pitch {
        position: relative;
        width: 200px;
        height: 2px;
        background-color: #666;
        margin: variables.$spacing-medium auto;

        &:before,
        &:after {
            position: absolute;
            content: "";
            width: 2px;
            height: 16px;
            top: -8px;
            background-color: #666;
        }

        &:before {
            left: 0;
        }

        &:after {
            right: 0;
        }

        &__note {
            font-size: 200%;
            font-weight: bold;
        }

        &__pointer {
            $pointerSize: variables.$spacing-medium;
            $borderSize: 3px;
            position: absolute;
            width: $pointerSize;
            height: $pointerSize;
            bottom: -(math.div($pointerSize, 2));
            margin-left: -(math.div($pointerSize, 2) + math.round(math.div($borderSize, 2)));
            border-radius: 50%;
            transition: left 250ms;

            &.off {
                background-color: #FF6600;
            }

            &.tuned {
                background-color: #00FF00;
            }
        }
    }

    &__decoration {
        position: absolute;
        width: 100%;
        top: -40px;

        &:before,
        &:after {
            position: absolute;
            top: 0;
        }

        &:before {
            content: "b";
            left: -3px;
        }

        &:after {
            content: "#";
            right: -3px;
        }
    }
}
</style>
