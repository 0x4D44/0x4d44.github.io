// Wave 46, S2 column bases (station baseline 39c3e14a s2: "the near column base is a chunky octagon (wv-platform-11-east x 470-580,
// y 515-750). It is heavier than b's slender ornate bases").
// MEASURED on 39c3e14a wv-platform-11-east: the near base's plinth and cornice spread about 2.4 shaft widths (0.62 m on the 0.26 m shaft),
// the die 1.6. R-wv1-b (read in memory, never copied): the pedestal's die 1.6-1.8 shaft widths (wave 40's measure) and its mouldings
// spreading little past the die, the widest about 1.9 shaft widths (ASSUMED reading: the dark green foot against the shadow behind it).
// So the plinth, the gilt torus, the collar and the cornice draw in toward the die, the widest point to 1.92 shaft widths (0.50 m); the die
// and every height are kept, so the panel map, roundels and gilt bands stay where they were. No triangle is added.

/** The wave-14 turned pedestal's profile, [height over the deck, radius, paint] (m), as WAVERLEY_W14_PEDESTAL.profile takes it. Was (wave
 *  40) [.312, .312, .27, .22, .205, .247, .201, .304, .304]. Every radius stays over 0.2 m, where waverley-w14-furniture.test.ts counts the
 *  round-shaded corners. ASSUMED, from the ratios above. */
export const WAVERLEY_W46_PEDESTAL_PROFILE:readonly (readonly [number,number,'p'|'g'])[]=[
 [0,.252,'p'],[.16,.252,'g'],[.27,.232,'p'],[.36,.22,'p'],[.82,.205,'g'],[.9,.234,'p'],[.95,.202,'p'],[1.16,.25,'g'],[1.2,.25,'p'],
];
/** The widest point over the shaft's width the test holds (R-wv1-b about 1.9; 39c3e14a 2.4). */
export const WAVERLEY_W46_BASE_SPREAD=1.95;
