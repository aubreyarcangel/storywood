/** Every pattern file, in the order patterns are taught. A new pattern is added here. Its creature goes in `src/wood/pictures.tsx`. */
import magicA from '../../content/patterns/a_e.json'
import ai from '../../content/patterns/ai.json'
import all from '../../content/patterns/all.json'
import cOrK from '../../content/patterns/c_or_k.json'
import ch from '../../content/patterns/ch.json'
import ck from '../../content/patterns/ck.json'
import ea from '../../content/patterns/ea.json'
import addEd from '../../content/patterns/ed_end.json'
import ee from '../../content/patterns/ee.json'
import endBlends from '../../content/patterns/end-blends.json'
import addEs from '../../content/patterns/es_end.json'
import doubles from '../../content/patterns/ff.json'
import magicI from '../../content/patterns/i_e.json'
import addIng from '../../content/patterns/ing_end.json'
import ng from '../../content/patterns/ng.json'
import nk from '../../content/patterns/nk.json'
import magicO from '../../content/patterns/o_e.json'
import oa from '../../content/patterns/oa.json'
import openVowels from '../../content/patterns/open.json'
import ouOw from '../../content/patterns/ou.json'
import owOe from '../../content/patterns/ow.json'
import qu from '../../content/patterns/qu.json'
import addS from '../../content/patterns/s_end.json'
import sh from '../../content/patterns/sh.json'
import shortA from '../../content/patterns/short-a.json'
import shortVowels from '../../content/patterns/short-vowels.json'
import startBlends from '../../content/patterns/start-blends.json'
import th from '../../content/patterns/th.json'
import magicU from '../../content/patterns/u_e.json'
import wh from '../../content/patterns/wh.json'

export const patternFiles = [
  shortA, shortVowels, sh, magicA, magicO, ouOw, ck, ch, th, magicI, ng, magicU,
  startBlends, endBlends, doubles, cOrK, nk, qu,
  wh, all, addS, addEs, openVowels, ee, ea, ai, oa, owOe, addIng, addEd,
].sort((a, b) => a.order - b.order)
