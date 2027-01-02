import type { PatternId } from './types'

/**
 * Patterns that are easy to mix up: the same sound spelled two ways (*cake, rain*), or letters that look alike (*snow, cow*),
 * or the same step with another letter (*sh, ch*, or the short vowels).
 * A mix asks about them side by side. Add a new pattern here when it is like one that is already taught.
 */
export const LOOK_ALIKES: readonly (readonly PatternId[])[] = [
  ['short-a', 'short-i', 'short-o', 'short-u', 'short-e', 'short-vowels'],
  ['a_e', 'ai'],
  ['o_e', 'oa', 'ow'],
  ['ee', 'ea', 'y_ee', 'ie'],
  ['ea', 'ea_e'],
  ['ou', 'ow'],
  ['ou', 'o_u', 'our_or'],
  ['ck', 'c_or_k'],
  ['sh', 'ch', 'th', 'wh'],
  ['ch', 'tch'],
  ['ng', 'nk'],
  ['s_end', 'es_end'],
  ['a_e', 'o_e', 'i_e', 'u_e'],
  ['i_e', 'igh', 'y_eye'],
  ['y_eye', 'y_ee'],
  ['open', 'old', 'ost'],
  ['u_e', 'oo', 'ew'],
  ['oo', 'oobook'],
  ['oa', 'oi'],
  ['all', 'al', 'aw'],
  ['ar', 'or', 'ore', 'er'],
  ['start-blends', 'start3'],
  ['c_or_k', 'soft_c'],
  ['dge', 'soft_g', 'age'],
  ['rabbit', 'tiger', 'beats', 'vowels2'],
  ['ing_end', 'dbl', 'drop_e'],
  ['es_end', 'y_to_i'],
  ['er', 'er_end', 'er_who', 'er_est'],
  ['air', 'ear'],
  ['or', 'wa', 'our_or'],
  ['kn', 'wr', 'mb'],
  ['nt', 'mark', 'own'],
  ['ch', 'ch_k'],
  ['ff', 'ph'],
  ['ai', 'eigh'],
  ['aw', 'augh'],
  ['un', 're'],
  ['ful', 'ly', 'ness', 'en'],
  ['le', 'el_al'],
  ['tion', 'ture', 'sion'],
  ['oobook', 'u_uu'],
  ['a_e', 'o_e', 'i_e', 'u_e', 'e_e'],
  ['ear', 'ear_er', 'er'],
  ['y_to_i', 'f_to_v'],
  ['ai', 'ain'],
  ['tion', 'ain'],
  ['tion', 'ci_ti', 'sion'],
  ['y_ee', 'i_ee'],
  ['y_eye', 'y_i', 'y_ee'],
  ['kn', 'gu_rh', 'wr'],
  ['ch', 'ch_k', 'ch_sh'],
  ['un', 're', 'pre'],
  ['un', 'non', 'in_im'],
  ['re', 'mis'],
  ['ness', 'ment'],
  ['er_who', 'or_ist'],
  ['le', 'able'],
  ['ful', 'ous'],
]

/** Patterns that are like no other. Every pattern is here or in a set above, so that a new one is not forgotten. */
export const LIKE_NO_OTHER: readonly PatternId[] = ['end-blends', 'qu', 'ed_end', 'joined', 'a_start', 've', 'same', 'over_under', 'uni_bi_tri', 'ic']

/** Every pattern in a set with this one. */
export const alikeTo = (id: PatternId): PatternId[] => [
  ...new Set(LOOK_ALIKES.filter((set) => set.includes(id)).flatMap((set) => set.filter((other) => other !== id))),
]
