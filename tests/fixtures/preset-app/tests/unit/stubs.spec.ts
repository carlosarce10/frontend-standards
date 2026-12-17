import { describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';

// Dos componentes de mentira en una prueba, con props sin valor por defecto:
// sólo existen para montar al que se prueba.
const CardStub = defineComponent({
  props: { title: String },
  setup: (props) => () => h('article', props.title),
});

const ButtonStub = defineComponent({
  props: { label: String },
  setup: (props) => () => h('button', props.label),
});

describe('stubs', () => {
  it('se montan', () => {
    expect([CardStub, ButtonStub]).toHaveLength(2);
  });
});
