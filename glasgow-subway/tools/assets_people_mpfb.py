"""people.glb from MPFB2 (MakeHuman Plugin For Blender, GPL code; MakeHuman targets / assets CC0 or CC-BY, see models/CREDITS.md).
Headless bpy 5.2: creates parametric MakeHuman bodies with the MPFB API, fits eyes / brows / lashes / hair / clothes from the MakeHuman asset packs, adds our own tartan kilts and
Highland garments, converts to a straight-arm rest pose, re-authors the shared animation clips (names from assets_people.clip_defs) on the MPFB `game_engine` skeleton and exports glTF.

Run:  HOME=<scratch>/mpfb/home python tools/assets_people_mpfb.py [--lod] [--out DIR] [id ...]
The MPFB extension + asset packs live OUTSIDE the repo (MPFB_DATA / HOME below).  This file contains only our own code."""
import re, bpy, sys, os, math, json, random, zlib
import addon_utils
from mathutils import Vector, Matrix, Quaternion
sys.path.insert(0, os.path.dirname(__file__))

SCRATCH = os.environ.get('MPFB_SCRATCH') or '/tmp/claude-0/-home-user/52020da6-bb97-5dd3-88b8-ef2e78784739/scratchpad/mpfb'   # textures, --blend output
DATA = os.environ.get('MPFB_DATA') or os.path.join(SCRATCH, 'home/.config/blender/5.2/extensions/.user/user_default/mpfb/data')
HERE = os.path.dirname(os.path.abspath(__file__))
OUTDIR = os.path.join(os.path.dirname(HERE), 'models')
LOD = '--lod' in sys.argv
if '--out' in sys.argv: OUTDIR = sys.argv[sys.argv.index('--out') + 1]
ARGS = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and sys.argv[i - 1] != '--out']

def P(*a): return os.path.join(DATA, *a)

def mpfb_setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    addon_utils.modules_refresh()
    addon_utils.enable('bl_ext.user_default.mpfb', default_set=True, persistent=True)

# ------------------------------------------------------------------ people (same ids / kinds as the previous procedural set so the sim's outfit mix keeps working)
# macro: gender 0 female .. 1 male; age (0.1875 = 11 y, 0.5 = 25 y, 1 = 90 y); race weights; skin = MakeHuman skin folder; H = target standing height (m, <= 1.80)
PEOPLE = [
    dict(id='man_commuter', kind='man', outfit='trousers', H=1.78, gender=1, age=0.55, weight=0.70, muscle=0.5, race=(0.05, 0.9, 0.05), skin='middleage_caucasian_male', eye='brown', brows='eyebrow009', lashes=None, hair='elvs_grump_hair', hair_col='#17120e', face=True,
         clothes=['elvs_male_shirt_tie_tucked1', 'elvs_male_trouser', 'mindfront_shoes_oxford_male']),
    dict(id='man_hoodie', kind='man', outfit='trousers', H=1.74, gender=1, age=0.40, weight=0.45, muscle=0.45, race=(0.1, 0.5, 0.4), skin='young_caucasian_male2', eye='brown', brows='eyebrow012', lashes=None, hair='culturalibre_hair_05', hair_col='#3a281c', face=True,
         clothes=['elvs_hooded_sweat_jacket1', 'punkduck_male_classic_jeans', 'culturalibre_sneakers']),
    dict(id='man_longcoat', lod_cloth=1000, lod_uv=True, kind='elder', outfit='trousers', H=1.80, gender=1, age=0.88, weight=0.5, muscle=0.5, race=(0.0, 1.0, 0.0), skin='old_caucasian_male', eye='brown', brows='eyebrow009', lashes=None, hair='short01', hair_col='#8c8c8c', hair_lift=True, face=True,
         clothes=['male_elegantsuit01', 'mindfront_shoes_monk_strap_male']),
    dict(id='man_elder', kind='elder', outfit='trousers', H=1.68, gender=1, age=0.88, weight=0.55, muscle=0.35, race=(0.0, 1.0, 0.0), skin='jartur69_old_slavic_male_with_genitals_and_beard', eye='brown', brows='eyebrow008', lashes=None, hair='short01', hair_col='#d0d0d0', hair_lift=True, face=True,
         clothes=['mindfront_knitted_sweater_01', 'mindfront_male_trousers_1', 'mindfront_shoes_oxford_male']),
    dict(id='man_puffer', kind='man', outfit='trousers', H=1.76, gender=1, age=0.42, weight=0.5, muscle=0.55, race=(0.05, 0.05, 0.9), skin='young_african_male', eye='brown', brows='eyebrow003', lashes=None, hair='elvs_maxwell_hair', hair_col='#17120e', face=True,
         clothes=['male_casualsuit04', 'culturalibre_sneakers']),
    dict(id='man_beard', kind='man', outfit='trousers', H=1.75, gender=1, age=0.52, weight=0.80, muscle=0.55, race=(0.0, 1.0, 0.0), skin='jartur69_middleage_slavic_male_with_genitals_and_beard', eye='blue', brows='eyebrow012', lashes=None, hair='elvs_grump_hair', hair_col='#4a3424', face=True, beard='#3b2a1e',
         clothes=['mindfront_knitted_sweater_02', 'punkduck_male_classic_jeans', 'toigo_ankle_boots_male']),
    dict(id='staff_hivis', lod_cloth=1000, lod_uv=True, kind='staff', outfit='trousers', H=1.78, gender=1, age=0.45, weight=0.5, muscle=0.5, race=(0.0, 1.0, 0.0), skin='young_caucasian_male', eye='blue', brows='eyebrow009', lashes=None, hair='short01', hair_col='#3a281c', face=True,
         clothes=['male_worksuit01', 'toigo_ankle_boots_male'], tint=(0.16, 0.2, 0.32), vest='#ff6a00'),
    dict(id='man_student', kind='man', outfit='trousers', H=1.84, gender=1, age=0.34, weight=0.4, muscle=0.4, race=(0.6, 0.3, 0.1), skin='young_asian_male', eye='brown', brows='eyebrow001', lashes=None, hair='culturalibre_hair_05', hair_col='#241812', face=True,
         clothes=['elvs_male_boho_top1', 'punkduck_male_classic_jeans', 'elvs_zombie_killer_sneakers']),
    dict(id='woman_coat', kind='woman', outfit='skirt_pencil', H=1.67, gender=0, age=0.52, weight=0.75, muscle=0.4, race=(0.0, 1.0, 0.0), skin='middleage_caucasian_female', eye='brown', brows='eyebrow007', lashes='eyelashes02', hair='long01', hair_col='#6d4a2c', face=True,
         clothes=['female_elegantsuit01', 'toigo_ankle_boots_female']),
    dict(id='woman_puffer', hue=150, kind='woman', outfit='shorts', H=1.62, gender=0, age=0.40, weight=0.45, muscle=0.4, race=(0.1, 0.85, 0.05), skin='young_caucasian_female', eye='blue', brows='eyebrow009', lashes='eyelashes01', hair='elvs_ashley_may_hair', hair_col='#d8b86c', face=True,
         clothes=['female_casualsuit02', 'culturalibre_sneakers']),
    dict(id='woman_dress', kind='woman', outfit='dress', H=1.75, gender=0, age=0.50, weight=0.5, muscle=0.4, race=(0.05, 0.05, 0.9), skin='young_african_female', eye='brown', brows='eyebrow010', lashes='eyelashes03', hair='toigo_inverted_bob', hair_col='#17120e', face=True,
         clothes=['toigo_shift_dress', 'mindfront_shoes_monk_strap_female']),
    dict(id='woman_elder', kind='elder', outfit='trousers', H=1.56, gender=0, age=0.90, weight=0.55, muscle=0.3, race=(0.0, 1.0, 0.0), skin='old_caucasian_female', eye='lightblue', brows='eyebrow011', lashes='eyelashes04', hair='toigo_curled_under_bob', hair_col='#d0d0d0', face=True,
         clothes=['janexx_old_female_sweater', 'mindfront_female_trousers_1', 'mindfront_shoes_monk_strap_female']),
    dict(id='woman_student', kind='woman', outfit='trousers', H=1.65, gender=0, age=0.33, weight=0.4, muscle=0.35, race=(0.3, 0.6, 0.1), skin='young_asian_female', eye='brown', brows='eyebrow001', lashes='eyelashes01', hair='toigo_inverted_bob', hair_col='#241812', face=True,
         clothes=['elvs_hooded_sweat_jacket1', 'punkduck_female_tight_jeans', 'punkduck_comfortable_sneakers']),
    dict(id='woman_scarf', hue=-60, kind='woman', outfit='trousers', H=1.63, gender=0, age=0.47, weight=0.5, muscle=0.35, race=(0.0, 0.1, 0.9), skin='middleage_african_female', eye='brown', brows='eyebrow012', lashes='eyelashes02', hair='elvs_island_princess_hair', hair_col='#17120e', face=True,
         clothes=['female_casualsuit01', 'toigo_ankle_boots_female']),
    dict(id='woman_bob', kind='woman', outfit='leggings', H=1.60, gender=0, age=0.44, weight=0.55, muscle=0.35, race=(0.0, 1.0, 0.0), skin='middleage_caucasian_female', eye='brown', brows='eyebrow006', lashes='eyelashes03', hair='toigo_blunt_bob', hair_col='#7a2f1a', face=True,
         clothes=['mindfront_knitted_sweater_01', 'elvs_disco_pants_skinny', 'toigo_ankle_boots_female']),
    dict(id='teen_boy', kind='teen', outfit='trousers', H=1.68, gender=1, age=0.26, weight=0.4, muscle=0.4, race=(0.1, 0.8, 0.1), skin='young_caucasian_male2', eye='blue', brows='eyebrow012', lashes=None, hair='short01', hair_col='#a87a43', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'mindfront_male_trousers_2', 'culturalibre_sneakers']),
    dict(id='teen_girl', kind='teen', outfit='trousers', H=1.58, gender=0, age=0.25, weight=0.4, muscle=0.35, race=(0.2, 0.7, 0.1), skin='young_caucasian_female2', eye='brown', brows='eyebrow007', lashes='eyelashes01', hair='elvs_hazel_hair', hair_col='#6d4a2c', face=True,
         clothes=['elvs_hooded_sweat_jacket1', 'punkduck_female_tight_jeans', 'punkduck_comfortable_sneakers']),
    dict(id='boy', kind='boy', outfit='trousers', H=1.38, gender=1, age=0.14, weight=0.45, muscle=0.4, race=(0.1, 0.8, 0.1), skin='young_caucasian_male', eye='brown', brows='eyebrow009', lashes=None, hair='short01', hair_col='#6d4a2c', face=True,
         clothes=['male_casualsuit03', 'culturalibre_sneakers']),
    dict(id='boy_small', kind='boy', outfit='trousers', H=1.20, gender=1, age=0.09, weight=0.5, muscle=0.4, race=(0.05, 0.05, 0.9), skin='young_african_male', eye='brown', brows='eyebrow003', lashes=None, hair='afro01', hair_col='#17120e', face=True,
         clothes=['mindfront_knitted_sweater_02', 'punkduck_male_classic_jeans', 'culturalibre_sneakers']),
    dict(id='girl', hue=110, kind='girl', outfit='shorts', H=1.30, gender=0, age=0.12, weight=0.45, muscle=0.35, race=(0.1, 0.8, 0.1), skin='young_caucasian_female', eye='brown', brows='eyebrow009', lashes='eyelashes01', hair='toigo_curled_under_bob', hair_col='#7a2f1a', face=True,
         clothes=['female_casualsuit02', 'culturalibre_sneakers']),
    dict(id='girl_small', kind='girl', outfit='dress', H=1.12, gender=0, age=0.07, weight=0.5, muscle=0.35, race=(0.0, 1.0, 0.0), skin='young_caucasian_female', eye='lightblue', brows='eyebrow009', lashes='eyelashes01', hair='toigo_blunt_bob_with_bangs', hair_col='#d8b86c', face=True,
         clothes=['toigo_shift_dress', 'mindfront_shoes_monk_strap_female']),
    # --- Highland dress / skirts (our own tartan garments are fitted over the MPFB body)
    dict(id='man_highland', kind='man', outfit='highland', H=1.77, gender=1, age=0.50, weight=0.5, muscle=0.5, race=(0.0, 1.0, 0.0), skin='young_caucasian_male', eye='bluegreen', brows='eyebrow012', lashes=None, hair='short01', hair_col='#6d4a2c', face=True,
         clothes=['toigo_male_suit_tie_and_jacket'], cut=('suit', 0.15), kilt=dict(kind='kilt', tart=0, sporran=True, belt=True, hose=('#ddd6bf', '#b5161e')), shoes='mindfront_shoes_oxford_male', hat=None, nolegs=True),
    dict(id='man_kilt_casual', kind='man', outfit='kilt', H=1.72, gender=1, age=0.45, weight=0.55, muscle=0.5, race=(0.0, 1.0, 0.0), skin='middleage_caucasian_male', eye='brown', brows='eyebrow009', lashes=None, hair='short03', hair_col='#8a4a24', face=True,
         clothes=['mindfront_knitted_sweater_02'], cut=('sweater', 0.15), kilt=dict(kind='kilt', tart=3, sporran=True, belt=True, hose=('#2c2d30', '#2c2d30')), shoes='toigo_ankle_boots_male', nolegs=True),
    dict(id='man_trews', kind='man', outfit='highland_trews', H=1.75, gender=1, age=0.48, weight=0.5, muscle=0.5, race=(0.0, 1.0, 0.0), skin='young_caucasian_male2', eye='brown', brows='eyebrow012', lashes=None, hair='elvs_grump_hair', hair_col='#a87a43', face=True,
         clothes=['elvs_male_shirt_tie_tucked1', 'elvs_male_trouser'], trews=2, shoes='mindfront_shoes_oxford_male', nolegs=True),
    dict(id='woman_sash', kind='woman', outfit='highland_dress', H=1.68, gender=0, age=0.46, weight=0.45, muscle=0.35, race=(0.0, 1.0, 0.0), skin='toigo_light_skin_female_freckles', eye='brown', brows='eyebrow007', lashes='eyelashes02', hair='toigo_inverted_bob', hair_col='#3b2414', face=True,
         clothes=['toigo_halter_dress_midi'], sash=1, shoes='mindfront_shoes_monk_strap_female'),
    dict(id='girl_school_kilt', kind='girl', outfit='school_kilt', H=1.34, gender=0, age=0.14, weight=0.45, muscle=0.35, race=(0.0, 1.0, 0.0), skin='young_caucasian_female', eye='lightblue', brows='eyebrow009', lashes='eyelashes01', hair='toigo_blunt_bob_with_bangs', hair_col='#d8b86c', face=True,
         clothes=['mindfront_knitted_sweater_01'], cut=('sweater', 0.12), kilt=dict(kind='pleated', tart=2, hem=0.10, hose=('#d9d9d9', '#d9d9d9')), shoes='mindfront_shoes_monk_strap_female', nolegs=True),
    dict(id='boy_kilt', kind='boy', outfit='kilt', H=1.28, gender=1, age=0.12, weight=0.45, muscle=0.4, race=(0.1, 0.8, 0.1), skin='young_caucasian_male', eye='brown', brows='eyebrow009', lashes=None, hair='culturalibre_hair_05', hair_col='#6d4a2c', face=True,
         clothes=['mindfront_knitted_sweater_02'], cut=('sweater', 0.12), kilt=dict(kind='kilt', tart=0, sporran=True, belt=False, hose=('#e0e0e0', '#b5161e')), shoes='mindfront_shoes_oxford_male', nolegs=True),
    dict(id='woman_mini', skirt_hue=130, kind='woman', outfit='skirt_short', H=1.64, gender=0, age=0.40, weight=0.45, muscle=0.35, race=(0.0, 0.1, 0.9), skin='young_african_female', eye='brown', brows='eyebrow010', lashes='eyelashes03', hair='long01', hair_col='#17120e', face=True,
         clothes=['toigo_camisole_top', 'mtknife_pleated_mini_skirt', 'toigo_ankle_boots_female']),
    dict(id='woman_midi', kind='woman', outfit='skirt_midi', H=1.66, gender=0, age=0.48, weight=0.5, muscle=0.35, race=(0.5, 0.4, 0.1), skin='middleage_asian_female', eye='brown', brows='eyebrow011', lashes='eyelashes02', hair='toigo_inverted_bob_with_bangs', hair_col='#3a281c', face=True,
         clothes=['toigo_fisherman_sweater', 'elvs_pencil_skirt', 'toigo_ankle_boots_female']),
    dict(id='teen_skirt', kind='teen', outfit='skirt_pleated', H=1.60, gender=0, age=0.27, weight=0.4, muscle=0.35, race=(0.1, 0.8, 0.1), skin='young_caucasian_female2', eye='brown', brows='eyebrow007', lashes='eyelashes01', hair='long01', hair_col='#6d4a2c', face=True,
         clothes=['toigo_camisole_top', 'mtknife_pleated_mini_skirt', 'mindfront_shoes_monk_strap_female']),
    # --- batch 1 (2026-11-07): teens and young adults. face=True: each gets seeded face targets of their own (face_targets). Ids must not
    #     contain boy/girl/kid/child unless they start with teen_ (people.js reads those as children). elvs_disco_pants_skinny rides high and
    #     comes through a T-shirt's hem: only under jumpers, hoodies and cardigans. Tried and dropped (renders, 2026-11-07): the o4saken hairs
    #     (draw as black shards), joepal_crude_t-shirt_female and namuhekam_male_polo_shirt (the jeans' waistband comes through), toigo_fisherman_sweater over
    #     elvs_disco_pants_skinny (the same), and
    #     mindfront_cardigan_long_open_front (a lab coat, with the top under it showing through). Batch 2 dropped: toigo_halter_dress_knee_length
    #     (skin through the skirt), fedora_cocked (draws as grey shards), elvs_male_trouser_short_1 (most of the seat missing). Batch 3 dropped (people_holes 30-96 cm2/view, skin at
    #     the edges): punkduck_retro_top, punkduck_retro_polka_dot_skirt, toigo_turtleneck_halter_top, mindfront_tank_top_01, punkduck_v_neck_top (skin at the neck),
    #     toigo_tiered_mini_skirt (165 under a tee), punkduck_female_short_jeans and Lycra shorts under toigo_keyhole_tank_top (31 LOD),
    #     the tube top + pleated mini of teen_tube on an adult body (55: skin through the skirt's waistband), and
    #     toigo_flats with Lycra (rest-pose skin count ~3400 whatever the top, hair or body; 559 in ankle boots; skin showed through the tee and sleeves too).
    dict(id='teen_skater', kind='teen', outfit='shorts', H=1.72, gender=1, age=0.29, weight=0.4, muscle=0.45, race=(0.05, 0.1, 0.85), skin='young_african_male', eye='brown', brows='eyebrow003', lashes=None, hair='afro01', hair_col='#17120e', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'punkduck_tennis_shoes'], shorts=('#4a6388', 0.78, 0.016)),
    dict(id='teen_runner', kind='teen', outfit='shorts', H=1.62, gender=1, age=0.25, weight=0.35, muscle=0.4, race=(0.0, 1.0, 0.0), skin='young_caucasian_male', eye='blue', brows='eyebrow012', lashes=None, hair='culturalibre_hair_05', hair_col='#8a3b1a', face=True,
         clothes=['elvs_crude_t-shirt_male', 'punkduck_running_shoes_01'], shorts=('#2b2b2e', 0.70, 0.012)),
    dict(id='teen_tube', skirt_hue=215, tris=9500, kind='teen', outfit='skirt_short', H=1.64, gender=0, age=0.32, weight=0.4, muscle=0.35, race=(0.05, 0.05, 0.9), skin='young_african_female', eye='brown', brows='eyebrow010', lashes='eyelashes01', hair='toigo_blunt_bob_with_bangs', hair_col='#17120e', face=True,
         clothes=['punkduck_tube_top', 'mtknife_pleated_mini_skirt', 'toigo_flats']),
    dict(id='teen_tee', kind='teen', outfit='shorts', H=1.57, gender=0, age=0.27, weight=0.4, muscle=0.35, race=(0.85, 0.1, 0.05), skin='young_asian_female', eye='brown', brows='eyebrow001', lashes='eyelashes01', hair='toigo_blunt_bob', hair_col='#17120e', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'punkduck_tennis_shoes'], shorts=('#5a7096', 0.82, 0.012)),
    dict(id='teen_hippy', kind='teen', outfit='leggings', H=1.63, gender=0, age=0.29, weight=0.4, muscle=0.35, race=(0.0, 1.0, 0.0), skin='young_caucasian_female2', eye='bluegreen', brows='eyebrow007', lashes='eyelashes02', hair='elvs_island_princess_hair', hair_col='#c9a25e', face=True,
         clothes=['elvs_hooded_sweat_jacket1', 'elvs_disco_pants_skinny', 'punkduck_comfortable_sneakers']),
    dict(id='teen_hood', kind='teen', outfit='trousers', H=1.75, gender=1, age=0.34, weight=0.45, muscle=0.45, race=(0.9, 0.1, 0.0), skin='young_asian_male', eye='brown', brows='eyebrow001', lashes=None, hair='short04', hair_col='#17120e', face=True,
         clothes=['elvs_hooded_sweat_jacket1', 'elvs_jeans_straight_leg', 'culturalibre_sneakers']),
    dict(id='ya_tee_jeans', kind='man', outfit='shorts', H=1.79, gender=1, age=0.43, weight=0.45, muscle=0.55, race=(0.0, 0.15, 0.85), skin='young_african_male', eye='brown', brows='eyebrow009', lashes=None, hair='short02', hair_col='#17120e', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'punkduck_running_shoes_01'], shorts=('#4a6388', 0.78, 0.016)),
    dict(id='ya_shorts', kind='woman', outfit='shorts', H=1.66, gender=0, age=0.41, weight=0.45, muscle=0.4, race=(0.0, 1.0, 0.0), skin='young_caucasian_female', eye='blue', brows='eyebrow009', lashes='eyelashes03', hair='elvs_daisy_hair', hair_col='#7a2f1a', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'punkduck_female_short_jeans', 'toigo_ballet_flats']),
    dict(id='ya_fedora', kind='man', outfit='trousers', H=1.77, gender=1, age=0.51, weight=0.75, muscle=0.5, race=(0.1, 0.85, 0.05), skin='young_caucasian_male2', eye='brown', brows='eyebrow012', lashes=None, hair='elvs_maxwell_hair', hair_col='#3a281c', face=True,
         clothes=['elvs_crude_t-shirt_male', 'punkduck_male_classic_jeans', 'toigo_ankle_boots_male'], hat=('fedora', '#5a5048')),
    dict(id='ya_tube_heels', kind='woman', outfit='trousers', H=1.68, gender=0, age=0.48, weight=0.4, muscle=0.35, race=(0.85, 0.1, 0.05), skin='young_asian_female', eye='brown', brows='eyebrow011', lashes='eyelashes02', hair='toigo_blunt_bob', hair_col='#17120e', face=True,
         clothes=['punkduck_tube_top', 'punkduck_female_tight_jeans', 'toigo_stiletto_booties']),
    dict(id='ya_knit', tris=9500, kind='woman', outfit='leggings', H=1.65, gender=0, age=0.52, weight=0.5, muscle=0.35, race=(0.05, 0.05, 0.9), skin='young_african_female', eye='brown', brows='eyebrow012', lashes='eyelashes03', hair='toigo_curled_under_bob', hair_col='#241812', face=True,
         clothes=['mindfront_knitted_sweater_01', 'elvs_disco_pants_skinny', 'toigo_flats']),
    dict(id='ya_bootcut', kind='woman', outfit='shorts', H=1.70, gender=0, age=0.46, weight=0.45, muscle=0.4, race=(0.2, 0.75, 0.05), skin='young_caucasian_female2', eye='brown', brows='eyebrow006', lashes='eyelashes01', hair='elvs_short_daisy_hair', hair_col='#4a3020', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'punkduck_tennis_shoes'], shorts=('#d9d2c0', 0.70, 0.012)),
    dict(id='ya_spiky', kind='man', outfit='shorts', H=1.83, gender=1, age=0.39, weight=0.35, muscle=0.4, race=(0.0, 1.0, 0.0), skin='young_caucasian_male', eye='bluegreen', brows='eyebrow009', lashes=None, hair='elvs_maxwell_hair', hair_col='#2a1d14', face=True,
         clothes=['elvs_crude_t-shirt_male', 'punkduck_tennis_shoes'], shorts=('#c9b48a', 0.62, 0.014)),
    dict(id='ya_winter', lod_cloth=1000, lod_uv=True, kind='woman', outfit='trousers', H=1.63, gender=0, age=0.50, weight=0.45, muscle=0.35, race=(0.0, 1.0, 0.0), skin='onlytheghosts_young_eurasian_female', eye='brown', brows='eyebrow009', lashes='eyelashes02', hair='ponytail01', hair_col='#d8b86c', face=True,
         clothes=['punkduck_winter_coat', 'punkduck_female_tight_jeans', 'toigo_ballet_flats']),
    # --- batch 2 (2026-11-07): adults, and the garments made here (add_garments): lycra=(leggings|shorts, colour) paints the body's own skin;
    #     baggy=f widens the jeans' legs by f at the hem; tuck=(bottom, top) pulls the bottom's waistband in under the top; hat=(cap|tophat|beret, colour). rare=f: the crowd takes this person only f of the times they come up.
    dict(id='adult_cap_baggy', kind='man', outfit='shorts', H=1.85, gender=1, age=0.52, weight=0.45, muscle=0.5, race=(0.05, 0.2, 0.75), skin='young_african_male', eye='brown', brows='eyebrow003', lashes=None, hair='short01', hair_col='#17120e', face=True,
         clothes=['elvs_male_logo_tshirt1', 'punkduck_running_shoes_01'], shorts=('#6b6f4a', 0.62, 0.016), baggy=0.55, tuck=('jeans', 'tshirt'), hat=('cap', '#1d2a4a')),
    dict(id='adult_runner', kind='woman', outfit='leggings', H=1.67, gender=0, age=0.55, weight=0.4, muscle=0.45, race=(0.0, 1.0, 0.0), skin='middleage_caucasian_female', eye='blue', brows='eyebrow009', lashes='eyelashes02', hair='ponytail01', hair_col='#b5854b', face=True,
         clothes=['punkduck_sleeveless_crop_top', 'punkduck_running_shoes_01'], lycra=('leggings', '#1a1a1e')),
    dict(id='adult_cyclist', kind='man', outfit='shorts', H=1.79, gender=1, age=0.60, weight=0.4, muscle=0.55, race=(0.0, 1.0, 0.0), skin='middleage_caucasian_male', eye='brown', brows='eyebrow012', lashes=None, hair='short03', hair_col='#5a4a3a', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'punkduck_cycling_shoes'], lycra=('shorts', '#121214')),
    dict(id='adult_tophat', kind='elder', outfit='trousers', H=1.68, gender=1, age=0.88, weight=0.5, muscle=0.5, race=(0.0, 0.15, 0.85), skin='old_african_male', eye='brown', brows='eyebrow009', lashes=None, hair='short01', hair_col='#8c8c8c', hair_lift=True, face=True,
         clothes=['toigo_suit_with_dinner_jacket', 'mindfront_shoes_oxford_male'], hat=('tophat', '#141414', 'felt'), rare=0.12),
    dict(id='adult_baggy_knit', kind='woman', outfit='trousers', H=1.64, gender=0, age=0.50, weight=0.4, muscle=0.35, race=(0.9, 0.1, 0.0), skin='young_asian_female', eye='brown', brows='eyebrow001', lashes='eyelashes01', hair='toigo_inverted_bob', hair_col='#3a281c', face=True,
         clothes=['mindfront_lusekofta', 'elvs_jeans_straight_leg', 'punkduck_comfortable_sneakers'], baggy=0.5, tuck=('jeans', 'lusekofta')),
    dict(id='adult_leggings_knit', kind='woman', outfit='leggings', H=1.62, gender=0, age=0.68, weight=0.55, muscle=0.35, race=(0.9, 0.1, 0.0), skin='middleage_asian_female', eye='brown', brows='eyebrow011', lashes='eyelashes02', hair='toigo_curled_under_bob_with_bangs', hair_col='#2a1d14', face=True,
         clothes=['mindfront_knitted_sweater_02', 'toigo_ankle_boots_female'], lycra=('leggings', '#3b2140')),
    dict(id='adult_cap_shorts', kind='woman', outfit='shorts', H=1.66, gender=0, age=0.53, weight=0.45, muscle=0.4, race=(0.1, 0.85, 0.05), skin='young_caucasian_female2', eye='bluegreen', brows='eyebrow007', lashes='eyelashes01', hair='toigo_inverted_bob', hair_col='#b5854b', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'punkduck_female_short_jeans', 'punkduck_tennis_shoes'], hat=('cap', '#2e5e3a')),
    dict(id='adult_oxford_shirt', lod_cloth=900, kind='elder', outfit='trousers', H=1.74, gender=1, age=0.86, weight=0.55, muscle=0.45, race=(0.7, 0.3, 0.0), skin='onlytheghosts_old_eurasian_male', eye='brown', brows='eyebrow009', lashes='eyelashes02', hair='short01', hair_col='#9a9a9a', hair_lift=True, face=True,
         clothes=['elvs_male_shirt_untucked_bd1', 'toigo_wool_pants', 'mindfront_shoes_oxford_male']),
    dict(id='adult_vneck', kind='woman', outfit='trousers', H=1.68, gender=0, age=0.58, weight=0.5, muscle=0.4, race=(0.0, 1.0, 0.0), skin='middleage_caucasian_female', eye='lightblue', brows='eyebrow010', lashes='eyelashes03', hair='elvs_50s_updo', hair_col='#c9a25e', face=True,
         clothes=['punkduck_v_neck_top', 'punkduck_female_tight_jeans', 'mindfront_shoes_oxford_female']),
    dict(id='adult_camo_cap', kind='man', outfit='shorts', H=1.86, gender=1, age=0.50, weight=0.5, muscle=0.55, race=(0.0, 1.0, 0.0), skin='young_caucasian_male', eye='blue', brows='eyebrow012', lashes=None, hair='short01', hair_col='#a87a43', face=True,
         clothes=['drednicolson_short-tail_camo_tee', 'culturalibre_sneakers'], shorts=('#c9b48a', 0.62, 0.014), hat=('cap', '#111111')),
    dict(id='adult_harem', kind='woman', outfit='trousers', H=1.65, gender=0, age=0.56, weight=0.78, muscle=0.35, race=(0.05, 0.05, 0.9), skin='young_african_female', eye='brown', brows='eyebrow010', lashes='eyelashes01', hair='afro01', hair_col='#17120e', face=True,
         clothes=['toigo_keyhole_tank_top', 'toigo_harem_pants', 'toigo_ballet_flats']),
    dict(id='adult_lusekofta', lod_cloth=1000, lod_uv=True, kind='elder', outfit='trousers', H=1.79, gender=1, age=0.86, weight=0.55, muscle=0.5, race=(0.05, 0.1, 0.85), skin='old_african_male', eye='brown', brows='eyebrow009', lashes=None, hair='short01', hair_col='#b0b0b0', hair_lift=True, face=True,
         clothes=['mindfront_lusekofta', 'elvs_jeans_straight_leg', 'punkduck_winter_boots'], baggy=0.4, tuck=('jeans', 'lusekofta')),
    dict(id='adult_tie_suit', kind='elder', outfit='trousers', H=1.72, gender=1, age=0.86, weight=0.6, muscle=0.4, race=(0.05, 0.35, 0.6), skin='mindfront_skin_male_african_middleage', eye='brown', brows='eyebrow008', lashes=None, hair='elvs_maxwell_hair', hair_col='#5a5a5a', hair_lift=True, face=True,
         clothes=['toigo_male_suit_tie_and_jacket', 'mindfront_shoes_monk_strap_male']),
    dict(id='adult_suit_bun', kind='woman', outfit='trousers', H=1.66, gender=0, age=0.60, weight=0.45, muscle=0.35, race=(0.85, 0.1, 0.05), skin='middleage_asian_female', eye='brown', brows='eyebrow001', lashes='eyelashes02', hair='elvs_50s_updo', hair_col='#17120e', face=True,
         clothes=['toigo_female_suit_2', 'mindfront_shoes_oxford_female']),
    # --- batch 3 (2026-11-07): two children (ids boy_* / girl_*: people.js reads those as children), four elders (elder_*), one member of staff (staff_*),
    #     seven adults; heels, a coat, a beret (hat=('beret', colour)).
    dict(id='boy_cap', hue=40, kind='boy', outfit='trousers', H=1.42, gender=1, age=0.16, weight=0.45, muscle=0.4, race=(0.85, 0.1, 0.05), skin='young_asian_male', eye='brown', brows='eyebrow001', lashes=None, hair='short01', hair_col='#17120e', face=True,
         clothes=['male_casualsuit01', 'culturalibre_sneakers'], hat=('cap', '#c8102e')),
    dict(id='girl_leggings', kind='girl', outfit='leggings', H=1.32, gender=0, age=0.13, weight=0.45, muscle=0.35, race=(0.05, 0.05, 0.9), skin='young_african_female', eye='brown', brows='eyebrow010', lashes='eyelashes01', hair='toigo_curled_under_bob', hair_col='#17120e', face=True,
         clothes=['mindfront_knitted_sweater_01', 'toigo_ballet_flats'], lycra=('leggings', '#2b4a8a')),
    dict(id='elder_man_cap', kind='elder', outfit='trousers', H=1.70, gender=1, age=0.86, weight=0.55, muscle=0.35, race=(0.05, 0.1, 0.85), skin='old_african_male', eye='brown', brows='eyebrow012', lashes=None, hair='short01', hair_col='#bfbfbf', face=True, hair_lift=True,
         clothes=['male_casualsuit06', 'mindfront_shoes_oxford_male'], hat=('cap', '#5a4a3a', 'tweed')),
    dict(id='elder_woman_coat', lod_cloth=1000, lod_uv=True, kind='elder', outfit='trousers', H=1.55, gender=0, age=0.88, weight=0.5, muscle=0.3, race=(0.9, 0.1, 0.0), skin='old_asian_female', eye='brown', brows='eyebrow001', lashes='eyelashes04', hair='elvs_50s_updo', hair_col='#cfcfcf', face=True,
         clothes=['punkduck_winter_coat', 'mindfront_female_trousers_1', 'toigo_ankle_boots_female']),
    dict(id='elder_man_suit', kind='elder', outfit='trousers', H=1.70, gender=1, age=0.92, weight=0.5, muscle=0.3, race=(0.85, 0.15, 0.0), skin='old_asian_male', eye='brown', brows='eyebrow008', lashes=None, hair='short01', hair_col='#e0e0e0', face=True, hair_lift=True,
         clothes=['toigo_male_suit_3', 'mindfront_shoes_monk_strap_male']),
    dict(id='elder_woman_dress', kind='elder', outfit='dress', H=1.58, gender=0, age=0.86, weight=0.6, muscle=0.3, race=(0.0, 0.1, 0.9), skin='old_african_female', eye='brown', brows='eyebrow012', lashes='eyelashes04', hair='toigo_curled_under_bob_with_bangs', hair_col='#cfcfcf', face=True,
         clothes=['elvs_simple_60s_dress', 'mindfront_shoes_monk_strap_female']),
    dict(id='staff_woman', lod_cloth=1000, lod_uv=True, kind='staff', outfit='trousers', H=1.66, gender=0, age=0.48, weight=0.5, muscle=0.4, race=(0.0, 1.0, 0.0), skin='middleage_caucasian_female', eye='blue', brows='eyebrow007', lashes='eyelashes02', hair='ponytail01', hair_col='#6d4a2c', face=True,
         clothes=['male_worksuit01', 'toigo_ankle_boots_female'], tint=(0.16, 0.2, 0.32), vest='#ff6a00'),
    dict(id='adult_heel_boots', kind='woman', outfit='trousers', H=1.76, gender=0, age=0.54, weight=0.4, muscle=0.35, race=(0.0, 1.0, 0.0), skin='young_caucasian_female', eye='bluegreen', brows='eyebrow009', lashes='eyelashes03', hair='elvs_ashley_may_hair', hair_col='#d8b86c', face=True,
         clothes=['elvs_hooded_sweat_jacket1', 'punkduck_female_tight_jeans', 'elvs_knee_high_heel_boots1']),
    dict(id='adult_camisole', kind='woman', outfit='trousers', H=1.64, gender=0, age=0.58, weight=0.5, muscle=0.35, race=(0.05, 0.05, 0.9), skin='middleage_african_female', eye='brown', brows='eyebrow010', lashes='eyelashes02', hair='elvs_50s_updo', hair_col='#17120e', face=True,
         clothes=['toigo_camisole_top', 'punkduck_female_tight_jeans', 'toigo_stiletto_booties']),
    dict(id='adult_beret', kind='woman', outfit='skirt_pencil', H=1.67, gender=0, age=0.62, weight=0.45, muscle=0.35, race=(0.0, 1.0, 0.0), skin='onlytheghosts_middle_aged_eurasian_female', eye='brown', brows='eyebrow006', lashes='eyelashes03', hair='toigo_blunt_bob', hair_col='#2e1d12', face=True,
         clothes=['toigo_female_suit', 'punkduck_riding_boots'], hat=('beret', '#7a1f2b', 'felt')),
    dict(id='adult_casual5', kind='man', outfit='trousers', H=1.73, gender=1, age=0.58, weight=0.85, muscle=0.5, race=(0.9, 0.1, 0.0), skin='middleage_asian_male', eye='brown', brows='eyebrow001', lashes=None, hair='short02', hair_col='#6a6660', face=True,
         clothes=['male_casualsuit05', 'culturalibre_sneakers']),
    dict(id='adult_casual2', hue=60, kind='man', outfit='trousers', H=1.78, gender=1, age=0.47, weight=0.5, muscle=0.55, race=(0.05, 0.05, 0.9), skin='young_african_male', eye='brown', brows='eyebrow003', lashes=None, hair='elvs_grump_hair', hair_col='#17120e', face=True,
         clothes=['male_casualsuit02', 'toigo_ankle_boots_male']),
    dict(id='adult_fisherman_leggings', kind='woman', outfit='leggings', H=1.63, gender=0, age=0.50, weight=0.45, muscle=0.4, race=(0.2, 0.75, 0.05), skin='young_caucasian_female2', eye='brown', brows='eyebrow007', lashes='eyelashes01', hair='elvs_island_princess_hair', hair_col='#4a3020', face=True,
         clothes=['toigo_fisherman_sweater', 'toigo_ankle_boots_female'], lycra=('leggings', '#5a2a6a')),
    dict(id='adult_sport_cap', kind='woman', outfit='trousers', H=1.70, gender=0, age=0.52, weight=0.4, muscle=0.45, race=(0.05, 0.1, 0.85), skin='young_african_female', eye='brown', brows='eyebrow012', lashes='eyelashes02', hair='toigo_inverted_bob', hair_col='#17120e', face=True,
         clothes=['female_sportsuit01', 'punkduck_running_shoes_01'], hat=('cap', '#e8e8e8')),
    # --- batch 4 (2026-11-14): "more smiley, attractive looking people", "several people with ginger hair", "some people with tattoos (perhaps some link to the Daily Flange)",
    #     "a man with a large beer belly wearing a string vest" (people.js walks a haggis behind him) and "a piper with their bagpipes".  smile= / belly= are baked
    #     MakeHuman targets (shape_targets); tattoos= are decals (build_tattoo); net= turns a garment into a string vest; pipes= builds the bagpipes; bags are CC-BY assets.
    dict(id='adult_string_vest', kind='man', outfit='trousers', H=1.71, gender=1, age=0.68, weight=1.0, muscle=0.3, belly=0.85, race=(0.0, 1.0, 0.0), skin='middleage_caucasian_male', eye='blue', brows='eyebrow008', lashes=None, hair='culturalibre_hair_05', hair_col='#b9703f', face=True,
         clothes=['elvs_male_athletic_tank1', 'mindfront_male_trousers_1', 'toigo_ankle_boots_male'], net='athletic_tank',
         tattoos=[dict(bone='upperarm_r', kind='anchor', t0=0.25, t1=0.75, width=110), dict(bone='lowerarm_l', kind='mum', t0=0.2, t1=0.7, width=120)]),
    dict(id='adult_piper', kind='man', outfit='highland', H=1.78, gender=1, age=0.46, weight=0.55, muscle=0.55, smile=0.3, race=(0.0, 1.0, 0.0), skin='young_caucasian_male', eye='blue', brows='eyebrow009', lashes=None, hair='short01', hair_col='#b5521c', face=True,
         clothes=['toigo_male_suit_tie_and_jacket'], cut=('suit', 0.15), kilt=dict(kind='kilt', tart=1, sporran=True, belt=True, hose=('#ddd6bf', '#1d3a2a')), shoes='mindfront_shoes_oxford_male', hat=('beret', '#1a2a22', 'felt'), nolegs=True, pipes=True),
    dict(id='ya_ginger_long', kind='woman', outfit='trousers', H=1.67, gender=0, age=0.36, weight=0.42, muscle=0.4, smile=0.7, race=(0.0, 1.0, 0.0), skin='toigo_light_skin_female_ginger', eye='brown', brows='eyebrow007', lashes='eyelashes02', hair='elvs_ashley_may_hair', hair_col='#b8541e', face=True,
         clothes=['punkduck_lace_up_blouse', 'punkduck_female_tight_jeans', 'toigo_ankle_boots_female', 'punkduck_handbag01']),
    dict(id='ya_ginger_braid', kind='woman', outfit='shorts', H=1.63, gender=0, age=0.33, weight=0.45, muscle=0.4, smile=0.55, race=(0.0, 1.0, 0.0), skin='young_caucasian_female2', eye='lightblue', brows='eyebrow009', lashes='eyelashes01', hair='elvs_keylth_hair', hair_col='#c0602a', hair_lift=True, face=True,
         clothes=['punkduck_retro_top', 'punkduck_comfortable_sneakers'], shorts=('#7a8fb0', 0.80, 0.012), tattoos=[dict(bone='upperarm_l', kind='thistle', t0=0.3, t1=0.8, width=110)]),
    dict(id='ya_ginger_lad', hue=-110, kind='man', outfit='trousers', H=1.77, gender=1, age=0.35, weight=0.45, muscle=0.6, smile=0.6, race=(0.0, 1.0, 0.0), skin='young_caucasian_male2', eye='blue', brows='eyebrow012', lashes=None, hair='elvs_grump_hair', hair_col='#b4501c', face=True,
         clothes=['male_casualsuit02', 'culturalibre_sneakers']),
    dict(id='teen_ginger', kind='teen', outfit='shorts', H=1.70, gender=1, age=0.27, weight=0.4, muscle=0.45, smile=0.45, race=(0.0, 1.0, 0.0), skin='young_caucasian_male', eye='brown', brows='eyebrow009', lashes=None, hair='elvs_maxwell_hair', hair_col='#c4662c', hair_lift=True, face=True,
         clothes=['elvs_male_logo_tshirt1', 'punkduck_tennis_shoes'], shorts=('#3d4f6e', 0.70, 0.016)),
    dict(id='girl_ginger', hue=170, kind='girl', outfit='trousers', H=1.28, gender=0, age=0.12, weight=0.45, muscle=0.35, smile=0.7, race=(0.0, 1.0, 0.0), skin='young_caucasian_female', eye='bluegreen', brows='eyebrow009', lashes='eyelashes01', hair='elvs_daisy_hair', hair_col='#c8642a', face=True,
         clothes=['female_casualsuit01', 'culturalibre_sneakers']),
    dict(id='ya_smile_dress', kind='woman', outfit='dress', H=1.68, gender=0, age=0.36, weight=0.42, muscle=0.4, smile=0.8, race=(0.05, 0.05, 0.9), skin='young_african_female', eye='brown', brows='eyebrow010', lashes='eyelashes03', hair='afro01', hair_col='#17120e', face=True,
         clothes=['mindfront_f_dress_08', 'toigo_ballet_flats']),
    dict(id='ya_smile_polo', kind='man', outfit='trousers', H=1.76, gender=1, age=0.37, weight=0.45, muscle=0.6, smile=0.7, race=(0.85, 0.1, 0.05), skin='young_asian_male', eye='brown', brows='eyebrow001', lashes=None, hair='elvs_maxwell_hair', hair_col='#17120e', face=True,
         clothes=['namuhekam_male_polo_shirt', 'mindfront_male_trousers_2', 'mindfront_shoes_oxford_male']),
    dict(id='ya_tattoo_tank', kind='woman', outfit='shorts', H=1.66, gender=0, age=0.38, weight=0.42, muscle=0.5, smile=0.5, race=(0.1, 0.8, 0.1), skin='young_caucasian_female', eye='brown', brows='eyebrow006', lashes='eyelashes02', hair='elvs_keylth_hair', hair_col='#17120e', face=True,
         clothes=['mindfront_tank_top_01', 'punkduck_winter_boots'], shorts=('#5a7096', 0.82, 0.012),
         tattoos=[dict(bone='lowerarm_l', kind='flange', t0=0.12, t1=0.88, width=150), dict(bone='upperarm_r', kind='band', t0=0.35, t1=0.65, width=340), dict(bone='upperarm_l', kind='swallow', t0=0.3, t1=0.75, width=110)]),
    dict(id='adult_tattoo_muscle', kind='man', outfit='shorts', H=1.77, gender=1, age=0.48, weight=0.6, muscle=0.85, smile=0.3, race=(0.0, 1.0, 0.0), skin='middleage_caucasian_male', eye='brown', brows='eyebrow012', lashes=None, hair='short02', hair_col='#3a281c', face=True,
         clothes=['elvs_male_muscle_shirt1', 'toigo_ankle_boots_male'], shorts=('#4a6388', 0.70, 0.016),
         tattoos=[dict(bone='lowerarm_r', kind='flange', t0=0.12, t1=0.88, width=150), dict(bone='lowerarm_l', kind='glesga', t0=0.12, t1=0.88, width=150), dict(bone='upperarm_l', kind='thistle', t0=0.3, t1=0.8, width=110), dict(bone='upperarm_r', kind='band', t0=0.4, t1=0.7, width=340)]),
    dict(id='adult_smile_blouse', kind='woman', outfit='trousers', H=1.66, gender=0, age=0.50, weight=0.45, muscle=0.4, smile=0.7, race=(0.0, 1.0, 0.0), skin='middleage_caucasian_female', eye='blue', brows='eyebrow007', lashes='eyelashes03', hair='elvs_keylth_hair', hair_col='#d8b86c', face=True,
         clothes=['punkduck_off-shoulder_long-sleeve_top', 'mindfront_female_trousers_1', 'toigo_flats']),
    dict(id='ya_smile_halter', kind='woman', outfit='trousers', H=1.62, gender=0, age=0.35, weight=0.42, muscle=0.4, smile=0.65, race=(0.85, 0.1, 0.05), skin='young_asian_female', eye='brown', brows='eyebrow001', lashes='eyelashes01', hair='elvs_short_daisy_hair', hair_col='#17120e', face=True,
         clothes=['toigo_turtleneck_halter_top', 'elvs_jeans_bootcut', 'toigo_ballet_flats']),
    # --- batch 5 (2026-11-15): summer. More legs out: denim cut-offs, bike shorts, leggings, crop and tube tops, and loose shorts for men and children
    #     (shorts=(colour, length hip->knee, stand-off): loose_layer, a second layer over painted skin).
    dict(id='sum_crop_denim', kind='woman', outfit='shorts', H=1.65, gender=0, age=0.36, weight=0.42, muscle=0.4, race=(0.0, 1.0, 0.0), skin='young_caucasian_female', eye='blue', brows='eyebrow009', lashes='eyelashes02', hair='ponytail01', hair_col='#d8b86c', face=True,
         clothes=['punkduck_sleeveless_crop_top', 'punkduck_female_short_jeans', 'punkduck_tennis_shoes']),
    dict(id='sum_tube_denim', kind='woman', outfit='shorts', H=1.69, gender=0, age=0.40, weight=0.45, muscle=0.4, race=(0.05, 0.05, 0.9), skin='young_african_female', eye='brown', brows='eyebrow010', lashes='eyelashes01', hair='afro01', hair_col='#17120e', face=True,
         clothes=['punkduck_tube_top', 'punkduck_female_short_jeans', 'punkduck_running_shoes_01']),
    dict(id='sum_crop_bike', kind='woman', outfit='shorts', H=1.63, gender=0, age=0.45, weight=0.4, muscle=0.5, race=(0.85, 0.1, 0.05), skin='young_asian_female', eye='brown', brows='eyebrow011', lashes='eyelashes02', hair='toigo_blunt_bob', hair_col='#17120e', face=True,
         clothes=['punkduck_sleeveless_crop_top', 'punkduck_running_shoes_01'], lycra=('shorts', '#1c2a4a')),
    dict(id='sum_tee_leggings', kind='woman', outfit='leggings', H=1.64, gender=0, age=0.62, weight=0.75, muscle=0.4, race=(0.0, 1.0, 0.0), skin='middleage_caucasian_female', eye='bluegreen', brows='eyebrow007', lashes='eyelashes03', hair='elvs_short_daisy_hair', hair_col='#8a6a48', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'punkduck_comfortable_sneakers'], lycra=('leggings', '#23232a')),
    dict(id='sum_loose_shorts_w', kind='woman', outfit='shorts', H=1.67, gender=0, age=0.55, weight=0.80, muscle=0.4, race=(0.1, 0.2, 0.7), skin='middleage_african_female', eye='brown', brows='eyebrow012', lashes='eyelashes03', hair='toigo_curled_under_bob', hair_col='#241812', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'punkduck_tennis_shoes'], shorts=('#c9b48a', 0.62, 0.014)),
    dict(id='teen_crop_leggings', kind='teen', outfit='leggings', H=1.61, gender=0, age=0.28, weight=0.4, muscle=0.4, race=(0.1, 0.85, 0.05), skin='young_caucasian_female2', eye='brown', brows='eyebrow007', lashes='eyelashes01', hair='elvs_daisy_hair', hair_col='#4a3020', face=True,
         clothes=['punkduck_sleeveless_crop_top', 'punkduck_tennis_shoes'], lycra=('leggings', '#4a1f3a')),
    dict(id='teen_cutoffs', kind='teen', outfit='shorts', H=1.59, gender=0, age=0.27, weight=0.4, muscle=0.35, race=(0.85, 0.1, 0.05), skin='young_asian_female', eye='brown', brows='eyebrow001', lashes='eyelashes01', hair='long01', hair_col='#17120e', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'punkduck_female_short_jeans', 'punkduck_tennis_shoes']),
    dict(id='teen_shorts_lad', kind='teen', outfit='shorts', H=1.71, gender=1, age=0.29, weight=0.4, muscle=0.45, race=(0.0, 1.0, 0.0), skin='young_caucasian_male2', eye='blue', brows='eyebrow009', lashes=None, hair='elvs_grump_hair', hair_col='#6d4a2c', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'punkduck_running_shoes_01'], shorts=('#20242c', 0.70, 0.016)),
    dict(id='sum_denim_shorts_m', kind='man', outfit='shorts', H=1.78, gender=1, age=0.42, weight=0.45, muscle=0.55, race=(0.0, 1.0, 0.0), skin='young_caucasian_male', eye='bluegreen', brows='eyebrow012', lashes=None, hair='short04', hair_col='#7a5a3a', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'culturalibre_sneakers'], shorts=('#4a6388', 0.78, 0.016)),
    dict(id='sum_chino_shorts_m', kind='man', outfit='shorts', H=1.84, gender=1, age=0.60, weight=0.55, muscle=0.5, race=(0.05, 0.15, 0.8), skin='middleage_african_male', eye='brown', brows='eyebrow009', lashes=None, hair='short01', hair_col='#17120e', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'punkduck_running_shoes_01'], shorts=('#8b7d5e', 0.82, 0.016)),
    dict(id='sum_shorts_asian_m', kind='man', outfit='shorts', H=1.72, gender=1, age=0.50, weight=0.45, muscle=0.5, race=(0.7, 0.3, 0.0), skin='middleage_asian_male', eye='brown', brows='eyebrow009', lashes='eyelashes02', hair='short01', hair_col='#17120e', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'punkduck_tennis_shoes'], shorts=('#2c3a2a', 0.74, 0.016)),
    dict(id='elder_shorts', kind='elder', outfit='shorts', H=1.70, gender=1, age=0.86, weight=0.55, muscle=0.35, race=(0.0, 1.0, 0.0), skin='old_caucasian_male', eye='brown', brows='eyebrow008', lashes=None, hair='elvs_grump_hair', hair_col='#8a8a8a', hair_lift=True, face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'culturalibre_sneakers'], shorts=('#a89a78', 0.88, 0.016)),
    dict(id='boy_shorts', kind='boy', outfit='shorts', H=1.34, gender=1, age=0.13, weight=0.45, muscle=0.4, race=(0.9, 0.1, 0.0), skin='young_asian_male', eye='brown', brows='eyebrow001', lashes=None, hair='elvs_grump_hair', hair_col='#17120e', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'culturalibre_sneakers'], shorts=('#2a3f6a', 0.75, 0.012)),
    dict(id='girl_shorts', kind='girl', outfit='shorts', H=1.26, gender=0, age=0.11, weight=0.45, muscle=0.35, race=(0.0, 1.0, 0.0), skin='young_caucasian_female', eye='blue', brows='eyebrow009', lashes='eyelashes01', hair='toigo_blunt_bob', hair_col='#b5854b', face=True,
         clothes=['toigo_basic_tucked_t-shirt', 'culturalibre_sneakers'], shorts=('#b0475a', 0.60, 0.012)),
]

# ------------------------------------------------------------------ helpers: mhmat / images / materials
def parse_mhmat(path):
    d = {}
    if not path or not os.path.exists(path): return d
    for ln in open(path, errors='ignore'):
        ln = ln.strip()
        if not ln or ln.startswith('#') or ln.startswith('//'): continue
        k, _, v = ln.partition(' ')
        d.setdefault(k, v.strip())
    d['_dir'] = os.path.dirname(path)
    return d

def mhclo_material(mhclo_path):
    for ln in open(mhclo_path, errors='ignore'):
        if ln.startswith('material '):
            return os.path.normpath(os.path.join(os.path.dirname(mhclo_path), ln[9:].strip()))
    return None

IMG_CACHE = {}
TEXDIR = os.path.join(SCRATCH, 'out', 'tex_lod' if LOD else 'tex')
os.makedirs(TEXDIR, exist_ok=True)
def load_image(path, maxpx, alpha=False, quality=80, srgb=True, lift=False, colors=48):
    """resized copy (PIL) -> bpy image; opaque maps become JPEG, alpha maps PNG; cached so shared textures are embedded once"""
    from PIL import Image
    key = (path, maxpx, alpha, lift, colors)
    if key in IMG_CACHE: return IMG_CACHE[key]
    if not os.path.exists(path): return None
    try:
        im = Image.open(path); im.load()
    except Exception as e:
        # A few community textures (elvs_katherine_hair/erbehairtex1.png) carry a metadata chunk (iCCP) with a bad checksum; the pixels are intact.
        # PIL refuses the file outright. Its lenient mode skips checksum errors in optional chunks, but would also accept a cut-off file, so it is
        # only used on a PNG that ends in its IEND marker (the file is complete).
        from PIL import ImageFile
        with open(path, 'rb') as fh: fh.seek(-12, 2); tail = fh.read()
        if not tail[4:8] == b'IEND': raise
        print('image: %s (%s) - reading with optional-chunk checksums ignored' % (os.path.basename(path), e))
        ImageFile.LOAD_TRUNCATED_IMAGES = True
        try: im = Image.open(path); im.load()
        finally: ImageFile.LOAD_TRUNCATED_IMAGES = False
    if max(im.size) > maxpx:
        s = maxpx / max(im.size); im = im.resize((max(8, int(im.size[0] * s)), max(8, int(im.size[1] * s))), Image.LANCZOS)
    base = os.path.splitext(os.path.relpath(path, DATA).replace(os.sep, '_'))[0] + f'_{maxpx}' + ('_lift' if lift else '') + ('_c%d' % colors if colors != 48 else '')
    if lift:
        # grey hair: the material tint multiplies the texture, and the short MakeHuman hairs are near black, so a grey tint stayed black (man_elder
        # had black hair at 88). Keep the strand shading but make it grey and light: luma over its own mean, to a mean of 0.8. The tint is done in
        # the image because glTF clamps a colour factor at 1.
        import numpy as _np
        rgba = _np.asarray(im.convert('RGBA')).astype(_np.float32); msk = rgba[..., 3] > 128
        lum = rgba[..., :3] @ _np.array([0.299, 0.587, 0.114], _np.float32)
        m0 = float(lum[msk].mean()) if msk.any() else 128.0
        # (a texture that is flat black - eyebrow007 - has no strand shading to keep: an even light grey, so the tint shows. Scaled, it stayed black and two
        # blondes kept black brows - review 23)
        g = _np.clip(lum / m0 * 0.8 * 255, 0, 255) if m0 >= 2.0 else _np.full_like(lum, 0.8 * 255)
        rgba[..., 0] = rgba[..., 1] = rgba[..., 2] = g
        im = Image.fromarray(rgba.astype(_np.uint8), 'RGBA')
    if alpha:
        # the colour bled out under the clear texels (face review 4, 'brows are decals with an outline'): their RGB was black, and filtering mixes it into every
        # soft edge - a dark rim round each brow, lash and hair card. Each clear texel takes the colour of the opaque texels near it, the soft ones partly.
        import numpy as _np
        rgba = _np.asarray(im.convert('RGBA')).astype(_np.float32) / 255.0; a_ = rgba[..., 3]; w = a_ ** 2; fill = rgba[..., :3].copy(); got = _np.zeros_like(a_)
        for r_ in (1.5, 4.0, 12.0, 40.0):
            wb = _blur3(w, r_); cb = _np.stack([_blur3(rgba[..., c] * w, r_) for c in range(3)], -1) / _np.maximum(wb, 1e-6)[..., None]
            k_ = _np.clip(wb * 50, 0, 1) * (1 - got); fill = fill * (1 - k_[..., None]) + cb * k_[..., None]; got = _np.maximum(got, _np.clip(wb * 50, 0, 1))
        t_ = _np.clip(a_ * 1.25, 0, 1)[..., None]; rgba[..., :3] = rgba[..., :3] * t_ + fill * (1 - t_)
        im = Image.fromarray((rgba * 255 + 0.5).astype(_np.uint8), 'RGBA')
        out = os.path.join(TEXDIR, base + '.png'); im.convert('RGBA').quantize(colors=colors, method=Image.FASTOCTREE).save(out, optimize=True)
    else:
        out = os.path.join(TEXDIR, base + '.jpg')
        if im.mode in ('RGBA', 'LA', 'P'):
            import numpy as _np
            rgba = _np.asarray(im.convert('RGBA')).astype(_np.float32); msk = rgba[..., 3] > 200
            if msk.any() and (~msk).mean() > 0.002:
                avg = rgba[..., :3][msk].mean(0); rgba[..., :3][~msk] = avg      # transparent texels (unused UV space) -> average cloth colour instead of black
            im = Image.fromarray(rgba[..., :3].astype(_np.uint8))
        im.convert('RGB').save(out, quality=quality)
    img = bpy.data.images.load(out); img.pack(); img.name = base
    if not srgb: img.colorspace_settings.name = 'Non-Color'
    IMG_CACHE[key] = img
    return img

MAT_CACHE = {}
def make_material(name, diffuse=None, normal=None, alpha=False, rough=0.6, tint=None, color=(0.8, 0.8, 0.8), spec=0.3, maxpx=1024, nmaxpx=512, metal=0.0, cull=False, lift=False, colors=48):
    key = (name, diffuse, normal, alpha, rough, tint, color, maxpx, lift, colors)
    if key in MAT_CACHE: return MAT_CACHE[key]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; bs = nt.nodes['Principled BSDF']
    bs.inputs['Roughness'].default_value = rough; bs.inputs['Metallic'].default_value = metal
    for nm in ('Specular IOR Level', 'Specular'):
        if nm in bs.inputs: bs.inputs[nm].default_value = spec
    m.use_backface_culling = False
    img = load_image(diffuse, maxpx, alpha=alpha, lift=lift, colors=colors) if diffuse else None
    if img:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = img
        if tint:
            mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0
            nt.links.new(t.outputs['Color'], mx.inputs[6]); mx.inputs[7].default_value = tint + (1.0,)
            nt.links.new(mx.outputs[2], bs.inputs['Base Color'])
        else:
            nt.links.new(t.outputs['Color'], bs.inputs['Base Color'])
        if alpha: nt.links.new(t.outputs['Alpha'], bs.inputs['Alpha'])
    else:
        bs.inputs['Base Color'].default_value = tuple(color) + (1.0,)
    if normal:
        nimg = load_image(normal, nmaxpx, alpha=False, srgb=False)
        if nimg:
            tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = nimg
            nm_ = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tn.outputs['Color'], nm_.inputs['Color']); nt.links.new(nm_.outputs['Normal'], bs.inputs['Normal'])
    MAT_CACHE[key] = m
    return m

def hex_rgb(h): return tuple(int(h[i:i + 2], 16) / 255.0 for i in (1, 3, 5))
def lin(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

# ------------------------------------------------------------------ building a person
SEAT_TOP = 0.445; SEAT_HIP = 0.53
SKINMAT_CACHE = {}

def _services():
    from bl_ext.user_default.mpfb.services.humanservice import HumanService
    from bl_ext.user_default.mpfb.services.targetservice import TargetService
    return HumanService, TargetService

def macro_dict(spec):
    HumanService, TargetService = _services()
    md = TargetService.get_default_macro_info_dict()
    md.update(gender=float(spec['gender']), age=float(spec['age']), weight=float(spec['weight']), muscle=float(spec['muscle']), height=0.5, proportions=0.5)
    a, c, f = spec['race']
    md['race'] = dict(asian=a, caucasian=c, african=f)
    return md

REST_MOUTH_UP = 0.3
REST_MOUTH_SHAPE = (('mouth-upperlip-volume-decr', 0.45), ('mouth-cupidsbow-incr', 0.4), ('mouth-dimples-in', 0.3), ('mouth-trans-backward', 0.35), ('mouth-scale-depth-decr', 0.5), ('mouth-lowerlip-volume-decr', 0.3))   # (thinner still - upper 0.65, lower 0.5 - opened the lips onto the inside of the mouth: face review 6 trial)
FACE_REGIONS = dict(nose=0.5, mouth=0.3, chin=0.5, cheek=0.5, eyebrows=0.4, forehead=0.45, ears=0.5, eyes=0.35)   # region -> the largest weight used there   # (mouth 0.3, was 0.45: lopsided mouths and smirks at rest on ya_smile_polo, ya_tattoo_tank, teen_runner, woman_student, ya_ginger_braid ... - reviews 36 - 40)

def face_targets(human, seed):
    """A face of its own: MakeHuman's face targets, a third of each region's paired controls pushed one way by up to the region's limit, seeded
    by the person's id (the same build gives the same face). Left and right get the same value, and nothing slides off the middle line: faces stay symmetric. Only people whose spec
    sets face=True get them, so the people built before this keep their faces exactly."""
    import random, zlib
    _, TargetService = _services()
    import bl_ext.user_default.mpfb as mpfb_pkg
    root = os.path.join(os.path.dirname(mpfb_pkg.__file__), 'data', 'targets')
    rng = random.Random(zlib.crc32(seed.encode())); n = 0
    for region, lim in FACE_REGIONS.items():
        groups = {}
        for f in sorted(os.listdir(os.path.join(root, region))):
            if not f.endswith('.target.gz'): continue
            name = f[:-len('.target.gz')]; side = name[:2] if name[:2] in ('l-', 'r-') else ''
            core = name[len(side):]; key, _, way = core.rpartition('-')
            groups.setdefault(key, {}).setdefault(way, []).append(os.path.join(root, region, f))
        for key in sorted(groups):
            if rng.random() >= 0.33: continue
            ways = sorted(groups[key]); way = ways[rng.randrange(len(ways))]; w = round(rng.uniform(0.1, lim), 3)
            # (mouth-trans-in/out and nose-trans-in/out have no l-/r- pair: they slide the whole mouth or nose sideways, off the middle of the face - review 15's lopsided
            # mouths and smirks. The draw is kept, so every other face is as it was.)
            if way in ('in', 'out') and key.endswith('-trans'): continue
            # (nor the shapes that read as an expression held at rest: the corners of the mouth turned down or up, the whole mouth pushed out or in, and brows angled down
            # to the nose - the pouts, scowls and smirks of review 46: adult_smile_blouse, woman_midi, ya_smile_halter. The draw is kept here too.)
            if key in ('mouth-angles', 'mouth-scale-depth', 'mouth-lowerlip-ext', 'mouth-upperlip-ext') or (key == 'mouth-trans' and way in ('forward', 'backward')) or (key == 'eyebrows-angle' and way == 'down'): continue
            for path in groups[key][way]: TargetService.load_target(human, path, weight=w); n += 1
    # a resting mouth a little up at the corners: with the seeded corner targets gone, the base mesh's neutral mouth read as glum on nearly everyone (reviews 53 - 57)
    TargetService.load_target(human, os.path.join(root, 'mouth', 'mouth-angles-up.target.gz'), weight=REST_MOUTH_UP); n += 1
    # (face review 4: 'swollen, pillowy upper lips', 'no corner tucks in'): every face's upper lip a little thinner, its bow drawn, the corners set in
    for t, w in REST_MOUTH_SHAPE: TargetService.load_target(human, os.path.join(root, 'mouth', t + '.target.gz'), weight=w); n += 1
    print('face: %s %d targets' % (seed, n))

def shape_targets(human, spec):
    """smile=: ARKit-style face units (MakeHuman faceunits01 pack, CC0) baked into the face - a closed-mouth smile with the cheeks lifted. belly=: MakeHuman's
    stomach target, for a paunch the macro weight alone does not give. Loaded before the rig and the assets, so eyes, brows and clothes fit the result."""
    _, TargetService = _services()
    sm = 0.6 * spec.get('smile', 0)   # (60 %: the face's own smile morph (js/sim/smile.js) adds the rest when they smile; baked in at full strength, the resting faces read as fixed grins and smirks - reviews 37 - 40)
    if sm:
        for name, w in (('mouthSmileLeft', sm), ('mouthSmileRight', sm), ('cheekSquintLeft', 0.5 * sm), ('cheekSquintRight', 0.5 * sm), ('mouthDimpleLeft', 0.25 * sm), ('mouthDimpleRight', 0.25 * sm)):
            TargetService.load_target(human, P('targets', 'faceunits', name + '.target'), weight=w)
    if spec.get('belly'): TargetService.load_target(human, P('targets', 'stomach', 'stomach-pregnant-incr.target.gz'), weight=float(spec['belly']))

def body_height(h):
    dg = bpy.context.evaluated_depsgraph_get(); ev = h.evaluated_get(dg); me = ev.to_mesh()
    zs = [v.co.z for v in me.vertices]; ev.to_mesh_clear()
    return max(zs) - min(zs)

def add_asset(human, mhclo, kind):
    HumanService, _ = _services()
    return HumanService.add_mhclo_asset(mhclo, human, asset_type=kind, subdiv_levels=0, material_type='NONE', set_up_rigging=True, interpolate_weights=True, import_subrig=False, import_weights=True)

def select_only(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    if objs: bpy.context.view_layer.objects.active = objs[0]

def build_person(spec):
    HumanService, TargetService = _services()
    md = macro_dict(spec)
    h0 = HumanService.create_human(macro_detail_dict=md, scale=0.1)
    if spec.get('face'): face_targets(h0, spec['id'])
    hb = body_height(h0)
    me = h0.data; bpy.data.objects.remove(h0); bpy.data.meshes.remove(me)
    k = (spec['H'] - 0.02) / hb
    human = HumanService.create_human(macro_detail_dict=md, scale=0.1 * k)
    if spec.get('face'): face_targets(human, spec['id'])   # before the rig and every asset, so the rig, eyes and hair fit the face
    shape_targets(human, spec)
    rig = HumanService.add_builtin_rig(human, 'game_engine')
    pid = spec['id']
    parts = []            # (object, role, material kwargs)
    def put(rel, kind, role, subdir):
        path = P(subdir, rel, rel + '.mhclo')
        o = add_asset(human, path, kind)
        parts.append((o, role, mhclo_material(path)))
        return o
    eyes_mhclo = P('eyes', 'high-poly', 'high-poly.mhclo')
    o = add_asset(human, eyes_mhclo, 'Eyes'); parts.append((o, 'eyes', P('eyes', 'materials', spec['eye'] + '.mhmat')))
    put(spec['brows'], 'Eyebrows', 'brows', 'eyebrows')
    if spec.get('lashes'): put(spec['lashes'], 'Eyelashes', 'lashes', 'eyelashes')
    if spec.get('hair'): put(spec['hair'], 'Hair', 'hair', 'hair')
    for c in spec['clothes'] + ([spec['shoes']] if spec.get('shoes') else []):
        put(c, 'Clothes', 'cloth', 'clothes')
    replace_eyes_later = True
    # --- bake macro shape keys + apply body masks (clothes delete groups)
    select_only([human]); bpy.context.view_layer.objects.active = human
    arm_mod = human.modifiers.get('Armature'); arm_obj = arm_mod.object if arm_mod else rig
    if arm_mod: human.modifiers.remove(arm_mod)
    if human.data.shape_keys: bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
    for m in list(human.modifiers):
        if m.type == 'MASK':
            if any(w in m.name.lower() for w in ('dress', 'skirt', 'kimono', 'tunic', 'sash', 'halter')): human.modifiers.remove(m); continue
            bpy.ops.object.modifier_apply(modifier=m.name)
    am = human.modifiers.new('Armature', 'ARMATURE'); am.object = arm_obj
    # strip helper / joint vertex groups that are not bones (keeps the glTF clean)
    bones = set(b.name for b in rig.data.bones)
    for o in [human] + [p[0] for p in parts]:
        for vg in list(o.vertex_groups):
            if vg.name not in bones: o.vertex_groups.remove(vg)
    human['_body'] = 1
    person = dict(spec=spec, human=human, rig=rig, parts=parts, scale=k)
    replace_eyes(person)
    return person

def iris_detail(crop):
    """The iris of a 256 px eye crop (pupil radius ~12 px, iris ~50) redrawn over its own detail (face review 3: 'dead eyes', 'the girl's large dark irises'):
    MakeHuman's brown iris is near black (sRGB ~30) and every iris is flat from pupil to rim. Lifted to a believable brightness, with the structure a real iris
    shows at a glance - a lighter ring round the pupil (the collarette), radial fibres, and a dark limbal ring at the rim - and a crisp pupil."""
    import numpy as np
    from PIL import Image
    a = np.asarray(crop.convert('RGB')).astype(np.float32) / 255.0; H, W = a.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]; cx, cy = (W - 1) / 2, (H - 1) / 2; r = np.hypot(xx - cx, yy - cy) * 256.0 / W; th = np.arctan2(yy - cy, xx - cx)
    P, R = 12.5, 50.0; t = np.clip((r - P) / (R - P), 0, 1); ring = (r > P) & (r < R)
    L = a @ np.float32([0.299, 0.587, 0.114]); m = a[ring & (t > 0.15) & (t < 0.8)].mean(0); mL = float(m @ np.float32([0.299, 0.587, 0.114]))
    base = m * (max(mL, 0.30) / max(mL, 1e-3))
    dark = mL < 0.2
    if dark: base = np.float32([0.31, 0.21, 0.14])   # (the brown: an umber of believable brightness - at 0.44 it read amber)
    det = np.clip(L / np.maximum(_blur3(L, 6.0 * W / 256), 1e-3), 0.6, 1.5)
    rng = np.random.default_rng(5); nb = 240; fib = rng.random(nb).astype(np.float32); fib = (fib + np.roll(fib, 1) + np.roll(fib, -1)) / 3
    fn = fib[((th + np.pi) / (2 * np.pi) * nb).astype(int) % nb]
    prof = 1.0 + 0.3 * np.exp(-((t - 0.22) / 0.12) ** 2) - 0.5 * np.clip((t - 0.78) / 0.22, 0, 1) ** 1.5   # (collarette up, limbal ring down)
    iris = base[None, None, :] * (prof * (0.8 + 0.4 * fn) * det)[..., None]
    k = ((1.0 if dark else 0.7) * np.clip((r - P) / 1.2, 0, 1) * np.clip((R + 1.5 - r) / 2.0, 0, 1))[..., None]   # (crisp at the pupil, a soft step into the white; the light irises keep some of their own colour)
    a = a * (1 - k) + np.clip(iris, 0, 1) * k
    a = np.where((r <= P)[..., None], a * 0.25, a)   # (the pupil black)
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))

def replace_eyes(person):
    """MPFB's png eyes only texture a front dome (the rest maps to a transparent texel): rebuild two plain eyeballs at the same positions / size and map the iris + sclera crop of the MakeHuman eye texture onto them."""
    import bmesh
    from PIL import Image
    eyes = [o for o, r, _ in person['parts'] if r == 'eyes'][0]; spec = person['spec']
    vs = [v.co.copy() for v in eyes.data.vertices]
    balls = []
    for side in (-1, 1):
        sv = [c for c in vs if c.x * side > 0]
        mn = Vector((min(c.x for c in sv), min(c.y for c in sv), min(c.z for c in sv))); mx = Vector((max(c.x for c in sv), max(c.y for c in sv), max(c.z for c in sv)))
        ctr = (mn + mx) / 2; r = max(mx.x - mn.x, mx.z - mn.z) / 2 * 0.86
        ctr.y += 0.36 * r                      # sit a little deeper so the lids overlap the ball (0.36, was 0.30: face review 4, "the eyes sit proud of the lids")
        balls.append((ctr, r))
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap')
    for ctr, r in balls:
        bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=9, radius=r, matrix=Matrix.Translation(ctr), calc_uvs=False)
    bm.faces.ensure_lookup_table()
    # planar UV from the front (-y): u from x, v from z, per eyeball
    for f in bm.faces:
        cx = sum(v.co.x for v in f.verts) / len(f.verts)
        ctr, r = balls[0] if cx < 0 else balls[1]
        for l in f.loops:
            l[uvl].uv = (0.5 + (l.vert.co.x - ctr.x) / (2 * r), 0.5 + (l.vert.co.z - ctr.z) / (2 * r))
    me = bpy.data.meshes.new('eyes_new'); bm.to_mesh(me); bm.free()
    for p_ in me.polygons: p_.use_smooth = True
    ne = bpy.data.objects.new('eyes_new', me); bpy.context.scene.collection.objects.link(ne)
    vg = ne.vertex_groups.new(name='head'); vg.add(list(range(len(me.vertices))), 1.0, 'REPLACE')
    rig = person['rig']; ne.parent = rig; am = ne.modifiers.new('Armature', 'ARMATURE'); am.object = rig
    # texture: crop of the left-eye picture of the MakeHuman eye png (iris centre ~ (0.288, 0.710) in top-left coords, sclera diameter ~ 0.57)
    src = P('eyes', 'materials', spec['eye'] + '_eye.png')
    im = Image.open(src).convert('RGB'); W = im.size[0]
    cxp, cyp, half = 0.288 * W, 0.710 * W, 0.292 * W
    crop = im.crop((int(cxp - half), int(cyp - half), int(cxp + half), int(cyp + half))).resize((256, 256), Image.LANCZOS)
    if spec['eye'] == 'brown':
        # (2026-11-15, people review 1: MakeHuman's brown iris is a saturated red-brown that reads plain red on a lit face. Red-dominant texels are pulled to a dark
        #  umber of the same brightness pattern; the white of the eye and the pupil are left.)
        import numpy as np
        a = np.asarray(crop).astype(np.float32) / 255.0; r, g, b = a[..., 0], a[..., 1], a[..., 2]
        k = np.clip((r - np.maximum(g, b)) / np.maximum(r, 1e-3) * 2.2, 0, 1)[..., None]
        umber = r[..., None] * np.array([0.52, 0.33, 0.20], np.float32)
        crop = Image.fromarray((np.clip(a * (1 - k) + umber * k, 0, 1) * 255).astype(np.uint8))
    crop = iris_detail(crop)
    out = os.path.join(TEXDIR, f'eye_{spec["eye"]}_crop2.jpg'); crop.save(out, quality=90)
    person['eye_crop'] = out
    old = eyes; person['parts'] = [(ne if o is old else o, r, m) for o, r, m in person['parts']]
    bpy.data.objects.remove(old)
    return ne

def skin_normal(src, size=1024):
    """A tangent-space normal map for a skin texture, from the texture itself: its fine light and dark (wrinkles, creases, pores, stubble - photographed into
    MakeHuman's skins, deeper in the old ones) read as height, dark = low, against a local mean taken over the skin alone (so a UV island's edge is no step).
    Step 2 of the face plan (2026-12): the full model's skin had colour only, flat under a raking light. SKIN_NMK sets the strength (0: none)."""
    import numpy as np
    from PIL import Image
    k = float(os.environ.get('SKIN_NMK', '4')); sg = float(os.environ.get('SKIN_NMS', '2.5'))   # strength; the high-pass's radius in 2048-texel pixels
    if k <= 0: return None
    out = os.path.join(TEXDIR, 'nrm_' + os.path.basename(src).rsplit('.', 1)[0] + '_%g_%g.png' % (k, sg))
    if os.path.exists(out): return out
    def box(a, r, ax):
        c = np.cumsum(np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(2)], mode='edge'), axis=ax); n = a.shape[ax]
        sl = lambda s0, e: tuple(slice(s0, e) if i == ax else slice(None) for i in range(2))
        return (c[sl(2 * r + 1, 2 * r + 1 + n)] - c[sl(0, n)]) / (2 * r + 1)
    def blur(a, sg):   # three box passes: near enough a gaussian
        r = max(1, int(round(sg * 0.93)))
        for _ in range(3): a = box(box(a, r, 0), r, 1)
        return a
    a = np.asarray(Image.open(src).convert('RGB').resize((size * 2, size * 2), Image.LANCZOS)).astype(np.float32) / 255.0
    bg = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[-8:, :8].reshape(-1, 3), a[:8, -8:].reshape(-1, 3)]), 0)   # the unused UV space: one flat colour
    m = (np.abs(a - bg).sum(-1) > 0.03).astype(np.float32)
    L = np.log(a @ np.float32([0.3, 0.59, 0.11]) + 0.02)   # (log: a crease darkens dark skin by the same ratio as pale)
    h = blur(np.clip((L - blur(L * m, sg) / np.maximum(blur(m, sg), 1e-3)) * m, -0.12, 0.12), 0.7)   # (finer and clipped: at 6 texels and 0.25 the texture's blotches came up as lumps and glinting scars (renders 2026-12-05); 2.5 keeps creases, stubble, wrinkles)
    gx = np.zeros_like(h); gy = np.zeros_like(h); gx[:, 1:-1] = (h[:, 2:] - h[:, :-2]) * 0.5; gy[1:-1] = (h[2:] - h[:-2]) * 0.5
    s = k * size * 2 / 1024; n = np.dstack([-gx * s, gy * s, np.ones_like(h)]); n /= np.linalg.norm(n, axis=-1, keepdims=True)   # (glTF: +y is up the texture, rows run down it)
    Image.fromarray(np.uint8(np.clip(n * 127.5 + 127.5, 0, 255))).resize((size, size), Image.LANCZOS).save(out)
    return out

def beard_mask(u, v):
    """paint_beard's beard area (without its noise) at skin UV (u, v), image rows: 0 out, 1 in"""
    import numpy as np
    ss = lambda e0, e1, x: np.clip((x - e0) / (e1 - e0), 0, 1) ** 2 * (3 - 2 * np.clip((x - e0) / (e1 - e0), 0, 1))
    dy = np.abs(v - 0.515)
    u0 = 0.887 + 0.013 * np.exp(-((dy - 0.058) / 0.022) ** 2) - 0.022 * ss(0.088, 0.108, dy)
    lips = np.sqrt(((u - 0.906) / 0.018) ** 2 + (dy / 0.044) ** 2)   # (the lips: paint_beard finds them by their colour; the shells must keep off them too - face review 3, fur over the mouth)
    return ss(u0 - 0.002, u0 + 0.010, u) * (1 - ss(0.112, 0.13, dy)) * (1 - ss(0.985, 0.998, u)) * ss(0.95, 1.25, lips)

def fur_texture(col, k, n):
    """layer k of n of a beard's fur, tileable: each hair a short stroke lying along the face (MakeHuman's face lies on its side in the UV map, chin toward +u, so
    'down the face' is +x here), shifted further down the face layer by layer so the hairs lean, thinning toward their tips"""
    import numpy as np
    from PIL import Image
    out = os.path.join(TEXDIR, 'fur5_%s_%d_%d.png' % (col.strip('#'), k, n))
    if os.path.exists(out): return out
    # (face review 3: 1900 short dark strokes read as pepper specks - more, longer, finer hairs, lighter than the skin's painted beard under them)
    S = 256; N = 1500; rng = np.random.default_rng(11); P = rng.random((N, 2)) * S; shade = 0.8 + 0.5 * rng.random(N); life = rng.random(N)
    ang = (rng.random(N) - 0.5) * 0.7; t = k / max(1, n - 1)
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32); A = np.zeros((S, S), np.float32); C = np.zeros((S, S), np.float32)
    w = 0.9 * (1 - 0.5 * t) + 0.35; L = 13.0   # (13, was 7: hairs a few millimetres long, not dots - face review 3)
    for (x, y), sh, lf, an in zip(P, shade, life, ang):
        if lf < t * 0.65: continue   # (shorter hairs end before the outer layers)
        cx = x + 3.2 * k * np.cos(an); cy = y + 3.2 * k * np.sin(an)
        dx = (xx - cx + S / 2) % S - S / 2; dy = (yy - cy + S / 2) % S - S / 2
        ca, sa = np.cos(an), np.sin(an); px = dx * ca + dy * sa; py = -dx * sa + dy * ca
        a = np.clip(1.0 - np.sqrt((px / L) ** 2 + (py / w) ** 2), 0, 1) * 2.0; a = np.minimum(a, 1.0)
        C = np.where(a > A, sh * (0.85 + 0.3 * np.clip(px / L * 0.5 + 0.5, 0, 1)), C); A = np.maximum(A, a)
    c = np.array([int(col[1:3], 16), int(col[3:5], 16), int(col[5:7], 16)], np.float32) / 255.0
    rgb = np.clip(c[None, None, :] * C[..., None] * (1.3 + 0.5 * t), 0, 1)   # (the outer ends catch more light)
    Image.fromarray(np.uint8(np.dstack([rgb, A[..., None]]) * 255), 'RGBA').save(out)
    return out

def hair_shells(person, hobj, hd, hn, name, tint, lift):
    """Shells over a hair mesh (face review 3: 'hair is flat sheets on every head'): HAIR_SHELLS copies of the (simplified) hair pushed out from the head
    a step further each (HAIR_SHELL_MM millimetres a step), each with a layer of hair_detail's strands - fewer the further out - so the hair has depth
    and its surface and outline break into strands and clumps. Pushed away from the middle of the head, not along the normals: hair cards are drawn
    from both sides and their normals may point in. Returns the new objects (skinned like the hair: copies of it)."""
    import numpy as np
    n = int(os.environ.get('HAIR_SHELLS', '3')); step = float(os.environ.get('HAIR_SHELL_MM', '1.6')) / 1000 * person['spec']['H'] / 1.75
    if n <= 0 or hd is None or not os.path.basename(hd).startswith('strands_'): return []
    eyes = [o for o, r, _ in person['parts'] if r == 'eyes']
    if not eyes: return []
    ep = np.array([tuple(eyes[0].matrix_world @ v.co) for v in eyes[0].data.vertices]); hc = ep.mean(0) + np.array([0, 0.07, 0.03]) * person['spec']['H'] / 1.75   # (behind and above the eyes: the middle of the skull; the body faces -y here)
    out = []
    for k in range(n):
        tex = os.path.join(os.path.dirname(hd), 'strandsl_%s' % os.path.basename(hd)[len('strands_'):])
        if not os.path.exists(tex): break
        sh = hobj.copy(); sh.data = hobj.data.copy(); bpy.context.collection.objects.link(sh)
        mw = sh.matrix_world; inv = mw.inverted()
        for v in sh.data.vertices:
            w = mw @ v.co; nn = (mw.to_3x3() @ v.normal).normalized(); d = Vector(tuple(w)) - Vector(tuple(hc))
            if nn.dot(d) < 0: nn = -nn
            v.co = inv @ (w + nn * step * (k + 1))
        sh.data.materials.clear()
        sh.data.materials.append(make_material('alpha_hairfur_%d_%s' % (k, name), tex, hn, alpha=True, rough=0.55, spec=0.3, maxpx=512, nmaxpx=512, tint=tint, lift=lift, colors=128))
        out.append(sh)
    return out

def beard_shells(person, col, n=6, length=0.008, tile=22.0):
    """Fur shells over the beard (face review 1, 2026-12-05: 'the beard is a flat brown decal with a hard edge'): the beard area of the simplified body copied n times,
    each copy pushed out along the normals a step further (to `length` of the body's height, tapered to nothing at the beard's edge) and given a layer of hair
    cross-sections - the way games draw short fur and stubble. Returns the new object (skinned like the body: a copy of it)."""
    import bmesh, numpy as np
    body = person['human']
    sh = body.copy(); sh.data = body.data.copy(); bpy.context.collection.objects.link(sh)
    if sh.data.shape_keys: sh.shape_key_clear()
    bm = bmesh.new(); bm.from_mesh(sh.data); uvl = bm.loops.layers.uv.active; bm.normal_update()
    H = max(v.co.z for v in bm.verts) - min(v.co.z for v in bm.verts)
    fm = {f: float(np.mean([beard_mask(l[uvl].uv.x, 1.0 - l[uvl].uv.y) for l in f.loops])) for f in bm.faces}
    bmesh.ops.delete(bm, geom=[f for f, m in fm.items() if m < 0.12], context='FACES')
    vm = {}
    for f in bm.faces:
        for l in f.loops: vm[l.vert] = max(vm.get(l.vert, 0.0), float(beard_mask(l[uvl].uv.x, 1.0 - l[uvl].uv.y)))
    base = list(bm.faces); bverts = list(bm.verts); nrm = {v: v.normal.copy() for v in bverts}; co = {v: v.co.copy() for v in bverts}
    for k in range(n):
        geom = bmesh.ops.duplicate(bm, geom=base + bverts + list({e for f in base for e in f.edges}))
        vmap = geom['vert_map']; d = length * H / 1.75 * (k + 1) / n
        for v0 in bverts:
            v1 = vmap[v0]; v1.co = co[v0] + nrm[v0] * (d * (0.25 + 0.75 * vm.get(v0, 0.0)) + 0.0004 * H / 1.75)
        thin = [f for f0, f in geom['face_map'].items() if fm.get(f0, 1.0) < 0.12 + 0.6 * k / n]   # (the outer layers only inside the beard: toward its edge the fur thins layer by layer - face review 3, a slab with a jagged edge)
        for f in geom['face_map'].values():
            f.material_index = k
            for l in f.loops: l[uvl].uv = l[uvl].uv * tile
        if thin: bmesh.ops.delete(bm, geom=thin, context='FACES')
    bmesh.ops.delete(bm, geom=base, context='FACES')
    sh.data.materials.clear()   # (before the mesh is written: its faces' material indices are clamped to the slots there are)
    for k in range(n): sh.data.materials.append(make_material('alpha_beard_%d_%s' % (k, col.strip('#')), fur_texture(col, k, n), None, alpha=True, rough=0.6, spec=0.2, maxpx=256))
    bm.to_mesh(sh.data); bm.free()
    for m in sh.data.materials:
        for nd in m.node_tree.nodes:
            if nd.type == 'TEX_IMAGE': nd.extension = 'REPEAT'
    return sh

def paint_beard(src, col):
    """A full short beard and moustache painted on to a copy of a skin texture (MakeHuman's UV: the face lies on its side at the right of the map, chin to the
    right). People review 1: 'man_beard has no beard'. The jartur69 beard skin is CC0 but its stubble washes out to nothing at game texture sizes, so the beard
    area (below the nose, within the jaw, lips left alone) is blended toward the beard colour with a fine noise for texture. Returns the new file's path."""
    import numpy as np
    from PIL import Image
    out = os.path.join(TEXDIR, 'beard2_' + os.path.basename(src).rsplit('.', 1)[0] + col.strip('#') + '.png')
    if os.path.exists(out): return out
    im = Image.open(src).convert('RGB'); W, H = im.size; a = np.asarray(im).astype(np.float32) / 255.0
    yy, xx = np.mgrid[0:H, 0:W]; u = xx / W; v = yy / H
    ss = lambda e0, e1, x: np.clip((x - e0) / (e1 - e0), 0, 1) ** 2 * (3 - 2 * np.clip((x - e0) / (e1 - e0), 0, 1))
    dy = np.abs(v - 0.515); rng = np.random.default_rng(7); n = rng.random((H, W)).astype(np.float32)
    # the cheek line: just under the nose in the middle (the moustache), dipping down over the cheeks, rising again to the sideburns in front of the ears
    u0 = 0.887 + 0.013 * np.exp(-((dy - 0.058) / 0.022) ** 2) - 0.022 * ss(0.088, 0.108, dy) + (n - 0.5) * 0.005
    m = ss(u0 - 0.002, u0 + 0.010, u) * (1 - ss(0.112, 0.13, dy)) * (1 - ss(0.985, 0.998, u))
    lip = np.clip(((a[..., 0] - a[..., 1]) - 0.17) * 8, 0, 1) * (np.abs(u - 0.906) < 0.02) * (dy < 0.045)
    hw = 0.0195 * np.sqrt(np.clip(1 - ((u - 0.9095) / 0.0175) ** 2, 0, 1))   # (lip_paint's lips, a little larger: the colour test missed the lower lip - face review 3)
    lip = np.maximum(lip, (1 - ss(hw, hw + 0.003, dy)) * ss(0.8905, 0.8935, u) * (1 - ss(0.9265, 0.9295, u)))
    m = m * (1 - lip)
    # (face review 3, 'a flat wash with pepper specks': the hairs as streaks down the face - noise drawn out along +u, the way the hair grows - and the skin
    #  showing between them, the cover heaviest inside the beard and breaking up into separate hairs toward its edge)
    st = rng.random((H, W)).astype(np.float32)
    for _ in range(3): st = (st + np.roll(st, 1, 1) + np.roll(st, 2, 1) + np.roll(st, 3, 1) + np.roll(st, -1, 1) + np.roll(st, -2, 1) + np.roll(st, -3, 1)) / 7
    st = np.clip((st - st.mean()) / (st.std() + 1e-6) * 0.5 + 0.5, 0, 1)
    c = np.array([int(col[1:3], 16), int(col[3:5], 16), int(col[5:7], 16)], np.float32) / 255.0
    beard = c[None, None, :] * (0.6 + 0.8 * st[..., None])
    k = (np.clip(m * (0.55 + 0.6 * st) - (1 - m) * 0.3 * st, 0, 0.95))[..., None]
    Image.fromarray((np.clip(a * (1 - k) + beard * k, 0, 1) * 255).astype(np.uint8)).save(out)
    return out

def skin_balance(src, q_max=0.35):
    """A light skin's colour cast taken down (face review 4: 'the elders are orange overall'): MakeHuman's old light skins are painted far more saturated than its
    young ones - over the face, (r - b) / r 0.44 against 0.31. Their chroma is scaled so the face's mean comes to q_max; other skins come back untouched."""
    import numpy as np
    from PIL import Image
    im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(np.float32) / 255.0; H, W = a.shape[:2]
    r = a[int(.42 * H):int(.6 * H), int(.8 * W):int(.88 * W)].reshape(-1, 3).mean(0); q = (r[0] - r[2]) / max(r[0], 1e-3)
    if q <= q_max or float(r @ np.float32([0.299, 0.587, 0.114])) < 0.5: return src
    out = os.path.join(TEXDIR, 'bal_' + os.path.basename(src).rsplit('.', 1)[0] + '.png')
    if os.path.exists(out): return out
    L = (a @ np.float32([0.299, 0.587, 0.114]))[..., None]; a = L + (a - L) * (q_max / q)
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(out)
    print('skin balance: %s (r-b)/r %.2f -> %.2f' % (os.path.basename(src), q, q_max))
    return out

def lip_paint(src):
    """The mouth painted into a copy of a skin texture (face review 3: 'smeared mouths, no corner shadow or lip border', 'the girl's lips swollen', 'a pale streak
    under the girl's nose'). MakeHuman's skins give the lips a faint pink rim around the inside of the mouth, so at game size the lips read as pale swollen skin.
    In the UV (the face on its side, chin to the right) the upper lip runs u 0.894 - 0.905, the line where the lips meet 0.905 - 0.913, the lower lip 0.913 - 0.926,
    across v 0.497 - 0.535 (measured by rendering the UV as colour). Deepens the lips toward rose, draws the closure line darker with the corners tucked into
    shadow, a faint light border above the upper lip, a little shade under the lower one, and takes the highlight out of the philtrum."""
    import numpy as np
    from PIL import Image
    out = os.path.join(TEXDIR, 'lips2_' + os.path.basename(src).rsplit('.', 1)[0] + '.png')
    if os.path.exists(out): return out
    im = Image.open(src).convert('RGB'); W, H = im.size; a = np.asarray(im).astype(np.float32) / 255.0
    yy, xx = np.mgrid[0:H, 0:W]; u = (xx + 0.5) / W; v = (yy + 0.5) / H
    ss = lambda e0, e1, x: np.clip((x - e0) / (e1 - e0), 0, 1) ** 2 * (3 - 2 * np.clip((x - e0) / (e1 - e0), 0, 1))
    uc, vc = 0.9095, 0.516; dv = np.abs(v - vc)
    hw = 0.0195 * np.sqrt(np.clip(1 - ((u - uc) / 0.0175) ** 2, 0, 1))   # (the lips' half width at each u: an ellipse, widest at the closure line)
    lips = (1 - ss(hw - 0.003, hw + 0.001, dv)) * ss(0.8915, 0.8955, u) * (1 - ss(0.9245, 0.9285, u))
    rose = np.float32([0.94, 0.82, 0.81])
    lipc = np.clip(a * rose, 0, 1)   # (a shade deeper and rosier - at (0.86, 0.64, 0.64) and 75 % every mouth was coral lipstick, the old man's too)
    k = (0.6 * lips)[..., None]; a = a * (1 - k) + lipc * k
    seam = np.exp(-((u - 0.9092) / 0.0022) ** 2) * (1 - ss(0.017, 0.024, dv))
    corner = np.exp(-(((u - 0.9095) / 0.004) ** 2 + ((dv - 0.0205) / 0.004) ** 2))   # (the corners: where the lips tuck in, the darkest point of the mouth)
    a = a * (1 - 0.55 * np.maximum(seam, 0.8 * corner))[..., None]
    border = np.exp(-((u - (0.8935 - 0.0016)) / 0.0011) ** 2) * (1 - ss(0.012, 0.019, dv))   # (the vermilion border: a fine light line along the top of the upper lip)
    a = a * (1 + 0.05 * border)[..., None]
    under = np.exp(-((u - 0.9305) / 0.0035) ** 2) * (1 - ss(0.010, 0.018, dv))   # (the shade under the lower lip)
    a = a * (1 - 0.12 * under)[..., None]
    phil = ss(0.874, 0.879, u) * (1 - ss(0.889, 0.8925, u)) * (1 - ss(0.006, 0.011, dv))   # (the philtrum: MakeHuman's skins have a pale highlight streak there)
    r = max(1.0, 0.01 * W); m = np.stack([_blur3(a[..., c], r) for c in range(3)], -1)
    ex = np.clip(a - m, 0, None); a = a - ex * (0.85 * phil)[..., None]
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(out)
    return out

def _srckey(src):
    """a short file-name key for a derived texture: the source's name ends, and a hash of the whole name (the ends alone hid the 'lips_' prefix: a stale cache)"""
    import hashlib
    b = os.path.basename(src).rsplit('.', 1)[0]
    return b[-16:] + '_' + hashlib.md5(b.encode()).hexdigest()[:6]

def _blur3(a, r):
    """three box passes (near enough a gaussian of sigma ~ r), edges clamped"""
    import numpy as np
    r = max(1, int(round(r)))
    for _ in range(3):
        for ax in (0, 1):
            n = a.shape[ax]; c = np.cumsum(np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(a.ndim)], mode='edge'), axis=ax)
            sl = lambda s0, e: tuple(slice(s0, e) if i == ax else slice(None) for i in range(a.ndim))
            a = ((c[sl(2 * r + 1, 2 * r + 1 + n)] - c[sl(0, n)]) / (2 * r + 1)).astype(np.float32)
    return a

def hairline_edges(person, hobj, W, H):
    """The hair mesh's open edges that lie on the scalp (within ~1.2 cm of the skin: the hairline, the temples, the nape - not the cards' free ends, which hang
    away from it), drawn as lines on a WxH picture of the hair's UV map; and how many texels a centimetre of hair spans there. (None, 0) if there are none."""
    import bmesh, numpy as np
    from PIL import Image, ImageDraw
    from mathutils.bvhtree import BVHTree
    human = person['human']; mw = human.matrix_world; sc = person['spec']['H'] / 1.75
    bvh = BVHTree.FromPolygons([tuple(mw @ v.co) for v in human.data.vertices], [tuple(p.vertices) for p in human.data.polygons])
    dg = bpy.context.evaluated_depsgraph_get(); ev = hobj.evaluated_get(dg); me = ev.to_mesh()
    bm = bmesh.new(); bm.from_mesh(me); ev.to_mesh_clear(); uvl = bm.loops.layers.uv.active
    if uvl is None: bm.free(); return None, 0
    hw = hobj.matrix_world; im = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(im); dens = []; n = 0
    for e in bm.edges:
        if not e.is_boundary or not e.link_loops: continue
        a, b = (hw @ v.co for v in e.verts)
        if any(bvh.find_nearest(tuple(p), 0.012 * sc)[0] is None for p in (a, b, (a + b) * 0.5)): continue
        l = e.link_loops[0]; ua = l[uvl].uv; ub = l.link_loop_next[uvl].uv
        pa = (ua.x * W, (1 - ua.y) * H); pb = (ub.x * W, (1 - ub.y) * H)
        dr.line([pa, pb], fill=255, width=2); n += 1
        wl = (a - b).length
        if wl > 1e-5: dens.append(math.hypot(pa[0] - pb[0], pa[1] - pb[1]) / (wl / sc * 100))
    bm.free()
    if not n: return None, 0
    return np.asarray(im, np.float32) / 255.0, float(np.median(dens))

def hair_detail(src, px=1024, person=None, hobj=None):
    """Strands for a hair texture (face plan, hair: review 'flat plastic sheets, hard cut edges'). MakeHuman's hair pictures are soft at game size; this finds the
    way the strands run in the picture itself (its structure tensor), smears noise along that flow (line-integral convolution) into fine strands and broader
    clumps, and lays them over the picture: +-25 % brightness, and the half-transparent fringe of each card broken into strand ends instead of one soft cut.
    The same strand field gives a tangent-space normal map, so a raking light catches the strands. Returns (diffuse path, normal path)."""
    import numpy as np
    from PIL import Image, ImageFile
    tag = os.path.basename(os.path.dirname(src)) + '_' + os.path.basename(src).rsplit('.', 1)[0] + '_%d' % px + ('_hl' if hobj is not None else '') + 'f'
    od = os.path.join(TEXDIR, 'strands_' + tag + '.png'); on = os.path.join(TEXDIR, 'strandsn_' + tag + '.png')
    ol = os.path.join(TEXDIR, 'strandsl_%s.png' % tag)
    if os.path.exists(od) and os.path.exists(on) and os.path.exists(ol): return od, on
    try: im = Image.open(src); im.load()
    except Exception:
        ImageFile.LOAD_TRUNCATED_IMAGES = True
        try: im = Image.open(src); im.load()
        finally: ImageFile.LOAD_TRUNCATED_IMAGES = False
    im = im.convert('RGBA'); im = im.resize((px, max(8, px * im.size[1] // im.size[0])), Image.LANCZOS)
    rgba = np.asarray(im, np.float32) / 255.0; H, W = rgba.shape[:2]; s = W / 1024.0
    a = rgba[..., 3]; L = rgba[..., :3] @ np.float32([0.299, 0.587, 0.114])
    Lf = L * a + (1 - a) * _blur3(L * a, 8 * s) / np.maximum(_blur3(a, 8 * s), 1e-3)   # (the clear texels filled from their neighbours: else the edge of every opaque patch
    #  dominates the flow, and a flat patch - the cap of an updo - gets strands running round its outline in rings, 'woodgrain' (face review 3))
    gy, gx = np.gradient(_blur3(Lf, s)); wa = np.clip((a - 0.5) * 2, 0, 1) ** 2
    jxx = _blur3(gx * gx * wa, 6 * s); jyy = _blur3(gy * gy * wa, 6 * s); jxy = _blur3(gx * gy * wa, 6 * s)
    th = 0.5 * np.arctan2(2 * jxy, jxx - jyy); tx = (-np.sin(th)).astype(np.float32); ty = np.cos(th).astype(np.float32)   # (the gradient runs across the strands)
    coh = np.clip(1.5 * np.sqrt((jxx - jyy) ** 2 + 4 * jxy ** 2) / (jxx + jyy + 1e-8), 0, 1)
    rng = np.random.default_rng(11)
    def lic(noise, steps, h):
        acc = noise.copy(); n = 1
        for sgn in (1, -1):
            x = np.tile(np.arange(W, dtype=np.float32), (H, 1)); y = np.tile(np.arange(H, dtype=np.float32)[:, None], (1, W)); px_, py_ = tx, ty
            for _ in range(steps):
                xi = np.clip(x.astype(np.int32), 0, W - 1); yi = np.clip(y.astype(np.int32), 0, H - 1); dx = tx[yi, xi]; dy = ty[yi, xi]
                fl = (dx * px_ + dy * py_) < 0; dx = np.where(fl, -dx, dx); dy = np.where(fl, -dy, dy); px_, py_ = dx, dy   # (an orientation, not a direction: keep heading the same way)
                x = x + sgn * dx * h; y = y + sgn * dy * h
                acc += noise[np.clip(y.astype(np.int32), 0, H - 1), np.clip(x.astype(np.int32), 0, W - 1)]; n += 1
        acc /= n; return (acc - acc.mean()) / (acc.std() + 1e-6)
    fine = lic(rng.random((H, W), dtype=np.float32), int(14 * s) + 6, 1.0)
    clump = lic(np.asarray(Image.fromarray(rng.random((H // 6 + 1, W // 6 + 1), dtype=np.float32)).resize((W, H), Image.BILINEAR), np.float32), int(20 * s) + 6, 2.0)
    hgt = (0.65 * fine + 0.35 * clump) * coh
    out = rgba.copy(); out[..., :3] = np.clip(rgba[..., :3] * np.exp(0.22 * hgt)[..., None], 0, 1)
    out[..., 3] = np.clip(a + np.clip(1 - np.abs(a - 0.5) * 2, 0, 1) * 0.35 * np.tanh(0.9 * fine) * coh, 0, 1)
    if person is not None and hobj is not None:
        # the hairline: where the mesh stops on the scalp, thin the hair out over about a centimetre into strand ends, rather than one hard cut (face review 2:
        # 'hairlines are hard cuts'; the roots painted on the scalp under it - scalp_paint - carry on where it thins)
        lines, cm = hairline_edges(person, hobj, W, H)
        if lines is not None and cm > 0:
            r = max(2.0, min(40.0, 1.0 * cm)); f = _blur3(lines, r / 2.2); f = np.clip(f / max(1e-4, float(np.percentile(f[lines > 0.5], 50))), 0, 1) if (lines > 0.5).any() else f
            st = np.clip(0.5 + 0.35 * fine, 0, 1)
            out[..., 3] *= np.clip(1.0 - f * (1.35 - st), 0, 1)
            print('hairline: %s - %d texels of edge, %.1f texels/cm, fade %.0f texels' % (os.path.basename(src), int((lines > 0.5).sum()), cm, r))
    Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA').save(od)
    # the shells' layers (hair_shells): the same picture, keeping in each layer only the strands that stand above a rising threshold - the outer layers
    # sparse, so the hair's surface breaks up into strands and clumps toward its outside instead of ending on one smooth sheet
    r01 = np.clip(0.5 + 0.3 * (0.75 * fine + 0.25 * clump), 0, 1)
    lay = out.copy(); lay[..., 3] = out[..., 3] * r01; lay[..., :3] = np.clip(out[..., :3] * 1.12, 0, 1)   # (one picture for every layer: each layer's material cuts it at its own height, people.js HAIR_SHELL_CUT)
    Image.fromarray((lay * 255 + 0.5).astype(np.uint8), 'RGBA').save(ol)
    hb = _blur3(hgt, 0.7 * s); gx = np.zeros_like(hb); gy = np.zeros_like(hb); gx[:, 1:-1] = (hb[:, 2:] - hb[:, :-2]) * 0.5; gy[1:-1] = (hb[2:] - hb[:-2]) * 0.5
    k = float(os.environ.get('HAIR_NMK', '0.9')); n = np.dstack([-gx * k, gy * k, np.ones_like(hb)]); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    Image.fromarray(np.uint8(np.clip(n * 127.5 + 127.5, 0, 255))).save(on)
    return od, on

def scalp_paint(person, src):
    """The hair's roots painted on to the scalp under it (face plan, hair: 'hairline a hard cut, no soft fade into the skin'): skin within a couple of centimetres
    of the hair mesh, on the top, sides and back of the head (not the forehead, so a fringe leaves it alone), is blended toward the colour the hair shows, densest
    where the hair sits closest, with a fine speckle of roots at the edge. Where the cards part, scalp-coloured hair shows through instead of bare skin.
    Returns the new file's path, or src if the person has no hair."""
    import numpy as np
    from PIL import Image, ImageDraw
    from mathutils.bvhtree import BVHTree
    spec = person['spec']; hc = hair_shows(person)
    hp = [o for o, r, _ in person['parts'] if r == 'hair']
    if not hp or hc is None or spec.get('hair_col') is None: return src
    out = os.path.join(TEXDIR, 'scalp_%s_%s.png' % (spec['id'], _srckey(src)))
    if os.path.exists(out): return out
    H = spec['H']; sc = H / 1.75
    dg = bpy.context.evaluated_depsgraph_get(); vs = []; ps = []
    for o in hp:
        ev = o.evaluated_get(dg); me = ev.to_mesh(); b = len(vs)
        vs += [tuple(o.matrix_world @ v.co) for v in me.vertices]; ps += [tuple(b + i for i in p.vertices) for p in me.polygons]; ev.to_mesh_clear()
    bvh = BVHTree.FromPolygons(vs, ps)
    human = person['human']; me = human.data; getattr(me, 'calc_loop_triangles', lambda: None)(); mw = human.matrix_world
    co = np.array([tuple(mw @ v.co) for v in me.vertices], np.float32)
    eyes = [o for o, r, _ in person['parts'] if r == 'eyes'][0]; ep = np.array([tuple(eyes.matrix_world @ v.co) for v in eyes.data.vertices]); ec = ep.mean(0)
    # (the body faces -y here, +z up: the forehead's hairline sits ~5 cm above the brows; behind the face's front plane the hair comes down to the ears and nape)
    up = np.clip((co[:, 2] - (ec[2] + 0.045 * sc)) / (0.02 * sc), 0, 1)
    back = np.clip((co[:, 1] - (ec[1] + 0.065 * sc)) / (0.02 * sc), 0, 1) * np.clip((co[:, 2] - (ec[2] - 0.075 * sc)) / (0.02 * sc), 0, 1)
    region = np.maximum(up, back); w = np.zeros(len(co), np.float32)
    lim = 0.022 * sc
    for i in np.nonzero(region > 0)[0]:
        hit = bvh.find_nearest(tuple(co[i]), lim)
        if hit[0] is not None: w[i] = region[i] * (1 - np.clip((hit[3] - 0.004 * sc) / (lim - 0.004 * sc), 0, 1)) ** 1.5
    if w.max() <= 0: return src
    im = Image.open(src).convert('RGB'); Wd, Hd = im.size; mk = Image.new('F', (Wd, Hd), 0.0); dr = ImageDraw.Draw(mk)
    uvd = me.uv_layers.active.data
    for t in me.loop_triangles:
        ww = float(w[list(t.vertices)].mean())
        if ww <= 0.01: continue
        dr.polygon([(uvd[l].uv[0] * Wd, (1 - uvd[l].uv[1]) * Hd) for l in t.loops], fill=ww)
    m = _blur3(np.asarray(mk, np.float32), 3 * Wd / 2048)
    rng = np.random.default_rng(5); n = rng.random((Hd, Wd)).astype(np.float32)
    roots = np.clip((m * 1.6 - n * 0.9), 0, 1)   # (at the edge, where m is small, only some texels get a root: a speckled hairline, not a soft smudge)
    k = np.clip(np.maximum(m * 0.8, roots) * 0.85, 0, 0.85)[..., None]
    a = np.asarray(im, np.float32) / 255.0; c = np.float32(hc)[None, None, :] * (0.55 + 0.3 * n[..., None])   # (roots a shade darker than the lit hair: in its shadow)
    Image.fromarray((np.clip(a * (1 - k) + c * k, 0, 1) * 255 + 0.5).astype(np.uint8)).save(out)
    print('scalp: %s - %d head vertices under the hair' % (spec['id'], int((w > 0.05).sum())))
    return out

def skin_ao(person, src, px=1024):
    """Short-range ambient occlusion baked from the body's own shape (Cycles, the AO node's 'only local': other people in the scene cast none) and laid into a copy
    of the skin texture: the contact shadow in the corners of the mouth, the nostrils, the folds of the ears, the eye sockets and the crease of the lids - the baked
    occlusion every game head carries (face review 2: 'corners with no tuck shadow', 'nostrils with no depth', 'ears simple shells'). Returns the new path."""
    import numpy as np
    from PIL import Image
    spec = person['spec']; human = person['human']; sc = spec['H'] / 1.75
    out = os.path.join(TEXDIR, 'ao2_%s_%s.png' % (spec['id'], _srckey(src)))
    if os.path.exists(out): return out
    scn = bpy.context.scene; eng = scn.render.engine; scn.render.engine = 'CYCLES'; scn.cycles.samples = 4
    try: scn.cycles.device = 'CPU'
    except Exception: pass
    img = bpy.data.images.new('ao_' + spec['id'], px, px, float_buffer=True)
    m = bpy.data.materials.new('ao_bake'); m.use_nodes = True; nt = m.node_tree
    for nd in list(nt.nodes): nt.nodes.remove(nd)
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.only_local = True; ao.samples = 24; ao.inputs['Distance'].default_value = 0.025 * sc
    em = nt.nodes.new('ShaderNodeEmission'); outn = nt.nodes.new('ShaderNodeOutputMaterial'); tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = img; nt.nodes.active = tx
    nt.links.new(ao.outputs['AO'], em.inputs['Color']); nt.links.new(em.outputs['Emission'], outn.inputs['Surface'])
    human.data.materials.clear(); human.data.materials.append(m)
    hidden = [o for o in scn.objects if o is not human and not o.hide_render]
    for o in hidden: o.hide_render = True
    select_only([human]); bpy.context.view_layer.objects.active = human
    try:
        bpy.ops.object.bake(type='EMIT', margin=8, use_clear=True)
    finally:
        for o in hidden: o.hide_render = False
        scn.render.engine = eng; human.data.materials.clear(); bpy.data.materials.remove(m)
    a = np.array(img.pixels[:], np.float32).reshape(px, px, 4)[::-1, :, 0]; bpy.data.images.remove(img)
    a = np.clip(_blur3(a, 0.6), 0, 1) ** 2.5   # (a little soft: 4 samples of 24 rays is noisy; ^2.5: within 2.5 cm the occlusion is shallow, ~0.9 in the mouth corners - steepened, or only the nostrils showed)
    im = Image.open(src).convert('RGB'); W, H = im.size
    occ = np.asarray(Image.fromarray(a).resize((W, H), Image.BILINEAR), np.float32)
    k = float(os.environ.get('SKIN_AO', '0.65'))
    t = np.asarray(im, np.float32) / 255.0 * (1 - k * (1 - occ))[..., None]
    Image.fromarray((np.clip(t, 0, 1) * 255 + 0.5).astype(np.uint8)).save(out)
    print('ao: %s - mean %.3f, min %.3f' % (spec['id'], float(a.mean()), float(a.min())))
    return out

def hue_shift(src, deg, sat=1.0):
    """a copy of a texture with every hue turned by `deg` degrees (and saturation scaled by `sat`), kept in TEXDIR. Returns its path."""
    from PIL import Image
    out = os.path.join(TEXDIR, 'hue%+d_%s' % (deg, os.path.basename(src)))
    if os.path.exists(out): return out
    im = Image.open(src); a = im.getchannel('A') if 'A' in im.getbands() else None
    h, s_, v = im.convert('RGB').convert('HSV').split()
    h = h.point(lambda x: (x + int(round(deg / 360 * 256))) % 256); s_ = s_.point(lambda x: min(255, int(x * sat)))
    rgb = Image.merge('HSV', (h, s_, v)).convert('RGB')
    if a: rgb.putalpha(a)
    rgb.save(out); return out

def hair_lifted(spec):
    """is the hair texture lifted to a light grey before the tint (rather than the tint multiplying the near-black texture)? Grey hair (hair_lift), and fair hair:
    a light colour that is not red. Multiplied, a blonde tint on the dark strands came out auburn, ginger or black - review 23 found almost no blondes."""
    if spec.get('hair_lift'): return True
    if not spec.get('hair_col'): return False
    r, g, b = hex_rgb(spec['hair_col']); return 0.299 * r + 0.587 * g + 0.114 * b > 0.45 and g > 0.7 * r

def hair_shows(person):
    """the colour (sRGB 0..1) a person's hair is drawn in: the mean of its texture where it is opaque, times the tint (on the lifted texture for grey hair), or None"""
    spec = person['spec']
    if not spec.get('hair_col'): return None
    hp = [m for o, r, m in person['parts'] if r == 'hair']
    if not hp: return None
    mh = parse_mhmat(hp[0]); tex = mh.get('diffuseTexture')
    if not tex: return None
    import numpy as _np
    from PIL import Image
    from PIL import ImageFile
    try: im = Image.open(os.path.join(mh['_dir'], tex)); im.load()
    except Exception:   # (elvs_50s_updo's and others' PNGs carry bad optional-chunk checksums: read them as load_image does)
        ImageFile.LOAD_TRUNCATED_IMAGES = True
        try: im = Image.open(os.path.join(mh['_dir'], tex)); im.load()
        except Exception: return hex_rgb(spec['hair_col'])
        finally: ImageFile.LOAD_TRUNCATED_IMAGES = False
    im = im.convert('RGBA'); im.thumbnail((256, 256))
    a = _np.asarray(im).astype(_np.float32) / 255.0; msk = a[..., 3] > 0.5
    if not msk.any(): return None
    tl = lambda c: _np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    if hair_lifted(spec): base = [lin(0.8)] * 3
    else: base = [float(tl(a[..., k][msk]).mean()) for k in range(3)]
    t = [lin(c) for c in hex_rgb(spec['hair_col'])]
    out = [base[k] * t[k] for k in range(3)]
    return tuple((v * 12.92 if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055) for v in out)

# Photographs of faces to wear (tools/face_project.py): a folder per person id, holding face.json and the photos it names. Outside the repo - a face may be a real
# person's, or a generator's output the user has not chosen to publish. Leave it empty and every person keeps their MakeHuman face.
FACES = os.environ.get('PEOPLE_FACES') or os.path.join(SCRATCH, 'faces')

def face_texture(person, skin_tex):
    """The skin texture with the photographed face projected on to it (tools/face_project.py), or (skin_tex, None) when there is no face folder for this person.
    Returns (path, px): px is the texture size face.json asks for, if any (the face takes more texels than the default skin, e.g. 2048)."""
    folder = os.path.join(FACES, person['spec']['id'])
    if not os.path.exists(os.path.join(folder, 'face.json')): return skin_tex, None
    import numpy as np
    from PIL import Image
    import face_project as FP
    views, opt = FP.load_views(folder)
    human = person['human']; me = human.data; getattr(me, 'calc_loop_triangles', lambda: None)(); mw = human.matrix_world; nw = mw.to_3x3().inverted().transposed()
    hg = human.vertex_groups.get('head')
    if hg is None: raise RuntimeError('face: %s has no head vertex group' % person['spec']['id'])
    co = np.array([tuple(mw @ v.co) for v in me.vertices]); no = np.array([tuple((nw @ v.normal).normalized()) for v in me.vertices])
    hw = np.array([sum(g.weight for g in v.groups if g.group == hg.index) for v in me.vertices])
    uvd = me.uv_layers.active.data; tri_v = np.array([tuple(t.vertices) for t in me.loop_triangles]); tri_uv = np.array([[tuple(uvd[l].uv) for l in t.loops] for t in me.loop_triangles])
    eyes = [o for o, r, _ in person['parts'] if r == 'eyes'][0]; ep = np.array([tuple(eyes.matrix_world @ v.co) for v in eyes.data.vertices])
    eye2 = [ep[ep[:, 0] < 0].mean(0), ep[ep[:, 0] >= 0].mean(0)]
    px = int(opt.get('px', 0)) or None
    im = Image.open(skin_tex).convert('RGB'); work = max(1024, px or 1024) * 2   # (worked at twice the size it ships at, then make_material scales it down)
    if max(im.size) > work: im = im.resize((work, work * im.size[1] // im.size[0]), Image.LANCZOS)
    tex = np.asarray(im, np.float32) / 255.0
    # (at this point in the build the body faces -y, +z up: replace_eyes maps the eyes from the front, -y)
    out, alpha = FP.blend_face(tex, co[tri_v], no[tri_v], tri_uv, hw[tri_v], eye2, views, fwd=(0, -1, 0), up=(0, 0, 1), mask=opt.get('mask'), spread=float(opt.get('spread', 0.6)),
                               log=lambda m: print('face: %s - %s' % (person['spec']['id'], m)))
    os.makedirs(TEXDIR, exist_ok=True); path = os.path.join(TEXDIR, 'face_%s.png' % person['spec']['id'])
    Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(path)
    print('face: %s - %d texels from the photos -> %s' % (person['spec']['id'], int((alpha > 0.05).sum()), path))
    return path, px

def assign_materials(person, maxpx=1024):
    spec = person['spec']; human = person['human']
    sk = spec['skin']; mh = parse_mhmat(P('skins', sk, sk + '.mhmat'))
    human.data.materials.clear()
    skin_tex = os.path.join(mh['_dir'], mh['diffuseTexture'])
    skin_tex = skin_balance(skin_tex)
    plain = skin_tex; skin_tex, face_px = face_texture(person, skin_tex)   # (before the beard: the beard is painted over the face)
    face = '_face_' + spec['id'] if skin_tex != plain else ''   # (a texture of its own: a material of its own)
    if spec.get('beard'): skin_tex = paint_beard(skin_tex, spec['beard'])
    if not LOD: skin_tex = lip_paint(skin_tex)   # (the mouth: the full model only - from afar it does not show)
    relief = skin_tex   # (the normal map from the skin before the roots: shared between people who share a skin)
    sc_tex = skin_tex if LOD else scalp_paint(person, skin_tex)   # (the full model: its own skin texture with the hair's roots on the scalp)
    if sc_tex != skin_tex: skin_tex = sc_tex; face = face + '_scalp_' + spec['id']
    if not LOD and float(os.environ.get('SKIN_AO', '0.65')) > 0:
        skin_tex = skin_ao(person, skin_tex)
        if '_scalp_' not in face: face = face + '_ao_' + spec['id']
    skin_px = face_px if face_px and not LOD else maxpx * 2   # (the simplified model is only seen from afar: its usual size)
    nrm = None if LOD else skin_normal(relief)   # (the simplified model is seen from 6 m and more: no relief to see)
    human.data.materials.append(make_material('skin_' + sk + ('_beard' if spec.get('beard') else '') + face, skin_tex, nrm, rough=0.55, spec=0.35, maxpx=skin_px, nmaxpx=skin_px))
    for o, role, mpath in person['parts']:
        mh = parse_mhmat(mpath); tex = mh.get('diffuseTexture'); nor = mh.get('normalmapTexture')
        o.data.materials.clear()
        if role == 'eyes':
            o.data.materials.append(make_material('eye_' + spec['eye'], person['eye_crop'], None, rough=0.18, spec=0.5, maxpx=256))
        elif role in ('brows', 'lashes'):
            # brows the colour of the hair, a shade darker, where the hair is light (ginger, fair, grey): the near-black texture gave every redhead heavy black
            # brows (review 20). Lashes stay dark.
            # (review 21: the colour written in the spec is a TINT on the hair's own texture, not the colour the hair shows - olive-green brows under auburn hair,
            # blue-grey under grey: take the colour the hair renders, the mean of its texture times the tint, as the grey-hair lift draws it)
            hc = hair_shows(person) if role == 'brows' else None
            light = hc is not None   # (any hair: dark hair gives dark brows of its own hue, not the texture's flat black - review 21's auburn girl had black brows)
            if light:   # (face review 3: a blonde's brows at the hair's own colour were 'a yellow smear', a grey-haired woman's 'a white band': brows grow darker and
                        #  duller than the hair on the head - 70 % of its brightness, a third of its colour washed out, for light hair only)
                l_ = 0.299 * hc[0] + 0.587 * hc[1] + 0.114 * hc[2]
                if l_ > 0.4: hc = tuple(0.7 * (l_ + 0.67 * (c - l_)) for c in hc)
            bt = tuple(min(1.0, lin(c * 1.0) / lin(0.8)) for c in hc) if light else None   # (at the hair colour itself: a shade darker, the thin strips in the shade of the brow ridge read black - review 22)
            btex = os.path.join(mh['_dir'], tex)
            if role == 'brows' and not LOD: btex = hair_detail(btex, px=512)[0]   # (face review 4, 'brows are painted decals': strands drawn along the brow's own flow, its edge broken into hairs)
            o.data.materials.append(make_material('alpha_' + role + '_' + os.path.basename(tex) + ('_s' if role == 'brows' and not LOD else '') + (spec['hair_col'] if light else ''), btex, None, alpha=True, rough=0.8, spec=0.0, maxpx=256 if LOD else 512, tint=bt, lift=light))   # (brows, lashes: 512 on the full model - at 256 the brows were painted bars, face review 1)
        elif role == 'hair':
            hd, hn = (os.path.join(mh['_dir'], tex), None) if LOD else hair_detail(os.path.join(mh['_dir'], tex), person=person, hobj=o)
            person.setdefault('hair_fur', []).append((o, hd, hn, os.path.basename(tex) + spec['hair_col'] + ('_lift' if hair_lifted(spec) else ''), tuple(lin(c) for c in hex_rgb(spec['hair_col'])), hair_lifted(spec)))   # (strands and their relief: the full model only)
            o.data.materials.append(make_material('alpha_hair_' + os.path.basename(tex) + spec['hair_col'] + ('_lift' if hair_lifted(spec) else ''), hd, hn, alpha=True, rough=0.55, spec=0.3, maxpx=512 if LOD else 1024,
                                                  nmaxpx=1024, tint=tuple(lin(c) for c in hex_rgb(spec['hair_col'])), lift=hair_lifted(spec), colors=48 if LOD else 192))
        else:
            if spec.get('net') and spec['net'] in o.name.lower():   # a string vest: the garment's own shape, our net for its texture (alpha-tested)
                o.data.materials.append(make_material('alpha_stringvest', net_texture(), None, alpha=True, rough=0.85, spec=0.05, maxpx=1024)); continue
            tr = mh.get('transparent', 'False') == 'True' and False
            tn = spec.get('tint') if 'suit' in o.name.lower() else None
            if spec.get('hue') and tex and 'casualsuit' in o.name.lower():   # (review 3: one blue logo tee on six people) the stock casual suits, each wearer a colour of their own
                tex = hue_shift(os.path.join(mh['_dir'], tex), spec['hue']); mh = dict(mh, _dir=os.path.dirname(tex)); tex = os.path.basename(tex)
            if spec.get('skirt_hue') and tex and 'skirt' in o.name.lower():   # (review 7: one red tartan mini on three people) the same pleated mini in another tartan
                tex = hue_shift(os.path.join(mh['_dir'], tex), spec['skirt_hue']); mh = dict(mh, _dir=os.path.dirname(tex)); tex = os.path.basename(tex)
            if tn is None and any(w in o.name.lower() for w in ('boots_female', 'monk_strap_female')): tn = (0.22, 0.14, 0.11)
            o.data.materials.append(make_material('cloth_' + os.path.basename(tex or o.name) + ('_t' if tn else ''), os.path.join(mh['_dir'], tex) if tex else None,
                                                  os.path.join(mh['_dir'], nor) if nor else None, rough=0.78, spec=0.15, maxpx=maxpx if role != 'shoe' else 512, nmaxpx=512, tint=tuple(lin(c) for c in tn) if tn else None))

def person_objects(person): return [person['human']] + [p[0] for p in person['parts']] + person.get('extra', [])

def orient_and_apose(person):
    rig = person['rig']; objs = person_objects(person)
    Rz = Matrix.Rotation(math.pi, 4, 'Z')
    for o in objs:
        o.data.transform(Rz); o.data.update()
    bpy.context.view_layer.objects.active = rig; select_only([rig])
    bpy.ops.object.mode_set(mode='EDIT')
    for eb in rig.data.edit_bones: eb.transform(Rz, scale=True, roll=True)
    bpy.ops.object.mode_set(mode='POSE')
    for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (1, 0, 0, 0)
    bpy.context.view_layer.update()
    def aim(name, target):
        pb = rig.pose.bones.get(name)
        if pb is None: return
        head = pb.head.copy(); d = (pb.tail - pb.head).normalized(); t = Vector(target).normalized()
        q = d.rotation_difference(t)
        M = Matrix.Translation(head) @ q.to_matrix().to_4x4() @ Matrix.Translation(-head)
        pb.matrix = M @ pb.matrix
        bpy.context.view_layer.update()
    for s in ('l', 'r'):
        out = 1.0 if rig.data.bones['upperarm_' + s].head_local.x > 0 else -1.0
        for nm, tg in (('upperarm_', (out * 0.07, 0.0, -1)), ('lowerarm_', (out * 0.05, 0.03, -1)), ('hand_', (out * 0.04, 0.06, -1))):
            aim(nm + s, tg)
        for f in ('index', 'middle', 'ring', 'pinky'):
            for i in (1, 2, 3): aim(f'{f}_0{i}_{s}', (out * 0.02, 0.10, -1))
        for i in (1, 2, 3): aim(f'thumb_0{i}_{s}', (-out * 0.20, 0.55, -0.8))
    bpy.ops.object.mode_set(mode='OBJECT')
    # bake the posed mesh, then make the pose the rest pose
    for o in objs:
        select_only([o])
        for m in list(o.modifiers):
            if m.type == 'ARMATURE': bpy.ops.object.modifier_apply(modifier=m.name)
    select_only([rig]); bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
    for o in objs:
        am = o.modifiers.new('Armature', 'ARMATURE'); am.object = rig
        o.parent = rig

# ------------------------------------------------------------------ our own garments (tartan kilts / pleated skirts / hose / sporran / trews / sash) fitted to the MPFB body
TARTAN_TEX = {}
def tartan_image(tid):
    if tid in TARTAN_TEX: return TARTAN_TEX[tid]
    import assets_people_tex as TX
    from PIL import Image
    alb, nrm, orm = TX.f_tartan(tid)
    out = os.path.join(TEXDIR, f'tartan{tid}.jpg'); Image.fromarray(alb).save(out, quality=88)
    img = bpy.data.images.load(out); img.pack(); img.name = f'tartan{tid}'
    TARTAN_TEX[tid] = (img, out)
    return TARTAN_TEX[tid]

def tartan_material(tid):
    key = ('tartan', tid)
    if key in MAT_CACHE: return MAT_CACHE[key]
    img, path = tartan_image(tid)
    m = bpy.data.materials.new(f'cloth_tartan{tid}'); m.use_nodes = True; nt = m.node_tree; bs = nt.nodes['Principled BSDF']
    bs.inputs['Roughness'].default_value = 0.9
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; t.extension = 'REPEAT'
    nt.links.new(t.outputs['Color'], bs.inputs['Base Color'])
    MAT_CACHE[key] = m
    return m

def solid_material(name, rgb, rough=0.7, metal=0.0):
    key = ('solid', name)
    if key in MAT_CACHE: return MAT_CACHE[key]
    m = bpy.data.materials.new(name); m.use_nodes = True; bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value = tuple(lin(c) for c in rgb) + (1.0,); bs.inputs['Roughness'].default_value = rough; bs.inputs['Metallic'].default_value = metal
    MAT_CACHE[key] = m
    return m

ARM_BONES = ('upperarm', 'lowerarm', 'hand', 'thumb', 'index', 'middle', 'ring', 'pinky')

def slab(human, z, band=0.012, side=0, over=(), need=0, into=None, hips=False):
    """extents of the body surface around height z: (xmin, xmax, ymin, ymax); side=-1/+1 restricts to one leg.
    over: garments worn there too (their torso part is measured as well, sleeves are not), so what is built goes over them.
    The clothes' delete groups have already removed the skin they cover - at a sweater's waist there is NO body left to measure, and the old
    silent fallback (an adult-sized 30 x 20 cm oval) gave the children's kilts a waistband standing several cm off the body. need > 0: return
    None when fewer points than that were found, so the caller can decide; need = 0 keeps the fallback (with a warning). into: a list that gets the (x, y)
    of every point measured (the kilt's rings follow the body's outline, not just its extents)."""
    xs = []; ys = []
    lim = abs(human.get('_thx', 0.1)) + 0.085
    harm = [vg.index for vg in human.vertex_groups if vg.name.startswith(ARM_BONES)] if hips else []   # hips: what a kilt goes round, so not the hands
    for v in human.data.vertices:
        c = v.co
        if abs(c.z - z) >= band or abs(c.x) >= lim or (side and c.x * side <= 0): continue
        if harm and sum(g.weight for g in v.groups if g.group in harm) > 0.3: continue   # a hand hanging beside the hips is not the hips (the kilt's outline-following rings would bulge out to it)
        xs.append(c.x); ys.append(c.y)
    for o in over:
        arm = [vg.index for vg in o.vertex_groups if vg.name.startswith(ARM_BONES)]
        for v in o.data.vertices:
            c = v.co
            if abs(c.z - z) >= band or abs(c.x) >= lim or (side and c.x * side <= 0): continue
            if arm and sum(g.weight for g in v.groups if g.group in arm) > 0.3: continue   # a sleeve hanging beside the hips
            xs.append(c.x); ys.append(c.y)
    if len(xs) < max(1, need):
        if band < 0.05: return slab(human, z, band * 2, side, over, need, into, hips)   # a coarse garment (a suit's trouser legs) can have no vertex row this close: look wider
        if need: return None
        print('slab: nothing measured at z=%.3f (side %d) - fallback oval' % (z, side)); return (-0.15, 0.15, -0.1, 0.1)
    if into is not None: into.extend(zip(xs, ys))
    return (min(xs), max(xs), min(ys), max(ys))

def new_part(person, name, bm, mat, groups_fn, role='kilt'):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p_ in me.polygons: p_.use_smooth = True
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    me.materials.append(mat)
    rig = person['rig']
    for b in rig.data.bones: ob.vertex_groups.new(name=b.name)
    for v in me.vertices:
        for bn, w in groups_fn(v.co):
            if w > 1e-4: ob.vertex_groups[bn].add([v.index], w, 'REPLACE')
    ob.parent = rig; am = ob.modifiers.new('Armature', 'ARMATURE'); am.object = rig
    person.setdefault('extra', []).append(ob); person.setdefault('extra_roles', {})[id(ob)] = role
    return ob

def kilt_weights(zt, zh, wmax, sl, back_factor=0.7):
    def fn(co):
        t = max(0.0, min(1.0, (zt - co.z) / max(1e-6, zt - zh)))
        wt = wmax * t ** 1.15 * (back_factor if co.y < 0.0 else 1.0)       # -y = back
        wr = max(0.0, min(1.0, 0.5 + sl * co.x / 0.30))
        return [('pelvis', (1 - wt) * 0.75), ('spine_01', (1 - wt) * 0.25), ('thigh_l', wt * wr), ('thigh_r', wt * (1 - wr))]
    return fn

HEM_DROP = 0.13   # = AnimCrowd._extendHem(drop) in js/sim/people.js: a cut top's hem is extruded this far straight down at load, to tuck inside the kilt

def waist_slab(person, z, into=None):
    """what a kilt (or its belt) must go round at height z: the body there, and - within HEM_DROP below a cut top's hem - that hem's loop, which the game extrudes
    straight down. Not the top's own cloth at z: below the cut it is gone, and above the cut the loose bottom of a sweater flares out (measuring it there
    stood the children's waistbands off their backs)."""
    human = person['human']; spec = person['spec']
    b = slab(human, z, need=1, into=into, hips=True)
    if spec.get('cut'):
        zc = person['rig'].data.bones['pelvis'].head_local.z + spec['cut'][1]
        if z >= zc - HEM_DROP:
            for o in worn_over(person):
                t = hem_loop(o, into) if spec['cut'][0] in o.name else None
                if t: b = t if not b else (min(b[0], t[0]), max(b[1], t[1]), min(b[2], t[2]), max(b[3], t[3]))
    if not b:   # no body left here at all (a suit's leg mask): what is worn there stands in for it
        b = slab(human, z, over=worn_over(person), need=1, into=into, hips=True)
    return b or slab(human, z, hips=True)   # (the last: the warned fallback)

def hem_loop(o, into=None):
    """extents (xmin, xmax, ymin, ymax) of a cut top's torso hem: the open boundary loop that encloses the body's centre line, the lowest such - the same
    loop js/sim/people.js _extendHem picks and extrudes straight down. (Measuring the top's cloth near the cut height instead caught its loose sides.)"""
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data)
    bd = [e for e in bm.edges if e.is_boundary]; adj = {}
    for e in bd:
        a, b = e.verts; adj.setdefault(a, []).append(b); adj.setdefault(b, []).append(a)
    seen, best, by = set(), None, 1e9
    for v in adj:
        if v in seen: continue
        comp, st = [], [v]; seen.add(v)
        while st:
            u = st.pop(); comp.append(u)
            for w in adj[u]:
                if w not in seen: seen.add(w); st.append(w)
        xs = [u.co.x for u in comp]; z = sum(u.co.z for u in comp) / len(comp)
        if len(comp) > 8 and min(xs) < -0.05 and max(xs) > 0.05 and z < by: by, best = z, comp
    r = (min(u.co.x for u in best), max(u.co.x for u in best), min(u.co.y for u in best), max(u.co.y for u in best)) if best else None
    if best and into is not None: into.extend((u.co.x, u.co.y) for u in best)
    bm.free(); return r

def worn_over(person):
    """the clothes a kilt / belt goes over (not footwear): measured with the body, see slab()"""
    return [o for o, r, _ in person['parts'] if r == 'cloth' and not any(w in o.name.lower() for w in ('shoe', 'boot', 'sneaker'))]

def convex_hull_2d(pts):
    """the convex hull of 2-D points, counter-clockwise (Andrew's monotone chain)"""
    P = sorted(set(pts))
    if len(P) < 3: return P
    cross = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo = []; hi = []
    for p in P:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(P):
        while len(hi) >= 2 and cross(hi[-2], hi[-1], p) <= 0: hi.pop()
        hi.append(p)
    return lo[:-1] + hi[:-1]

def ray_to_hull(hull, th):
    """distance from the origin along direction th to a convex polygon around the origin"""
    dx, dy = math.cos(th), math.sin(th); best = 0.0
    for i in range(len(hull)):
        (ax, ay), (bx, by) = hull[i], hull[(i + 1) % len(hull)]
        ex, ey = bx - ax, by - ay; den = dx * ey - dy * ex
        if abs(den) < 1e-12: continue
        t = (ax * ey - ay * ex) / den; u = (ax * dy - ay * dx) / den
        if t > 0 and -1e-9 <= u <= 1 + 1e-9: best = max(best, t)
    return best

def build_skirt(person, kd):
    import bmesh
    human = person['human']; rig = person['rig']; H = person['spec']['H'] / 1.0
    bn = rig.data.bones
    zt = bn['pelvis'].head_local.z + 0.105 * H / 1.75
    knee = bn['calf_l'].head_local.z
    kind = kd['kind']
    if kind == 'kilt': zh = knee + 0.01
    else: zh = knee + kd.get('hem', 0.12) * H / 1.75
    prm = dict(kilt=dict(flare=0.045, apron=0.80, npl=7, amp=0.020, thick=0.007, wmax=0.50), pleated=dict(flare=0.065, apron=0.0, npl=9, amp=0.016, thick=0.006, wmax=0.50))[kind]
    k = H / 1.75; prm = dict(prm, amp=prm['amp'] * k)   # pleat depth scales with the child; the flare does not - it is the room a swinging thigh needs
    # (measured 2026-11-07, tools/people_holes.mjs, stand + walk + gait: a flare scaled down with height showed 2-3x the skin through the children's kilts)
    n = 72; NR = 7
    cen = lambda z, into=None: waist_slab(person, z, into)   # round the body AND the top's tucked-in hem (the skin under a sweater is gone: see slab)
    rings = []
    def ring_at(z, t, inner=0.0, zup=None, zdn=None):
        # the cloth between two rings is straight: a ring must clear the body over the spans on both sides of it, up to the ring above and down to the one
        # below, or the belly's curve between two rings pokes through the chord (the children's tummies under the waistband, 2026-11-07: 7 mm clear at rest
        # and through in the idle sway). So measure at the ring and at thirds of the way to each neighbour.
        zs = [z] + ([z + (zup - z) / 3, z + 2 * (zup - z) / 3] if zup is not None else []) + ([z + (zdn - z) / 3, z + 2 * (zdn - z) / 3] if zdn is not None else [])
        pts = []; ex = [cen(zz, pts) for zz in zs]
        xmn = min(e[0] for e in ex); xmx = max(e[1] for e in ex); ymn = min(e[2] for e in ex); ymx = max(e[3] for e in ex)
        # LOD: the decimated kilt is a few big flat faces that cut into the hips as they swing; 8 mm more room below the waistband keeps them inside
        # (the near, full-detail kilt keeps the snug fit; the simplified one is only drawn beyond ~11 m)
        lx = (0.008 * min(1.0, t * 4)) if LOD else 0.0
        rx = max(abs(xmn), abs(xmx)) + 0.016 + lx + prm['flare'] * t ** 1.3; ry = (ymx - ymn) / 2 + 0.014 + lx + prm['flare'] * 0.8 * t ** 1.3; cy = (ymx + ymn) / 2
        # an oval through the extents is not enough: a hip is a rounded box, and on the diagonals (front of the hip bones, the seat) it reaches outside an
        # oval of its own width and depth - the skin came out there. So along each direction the ring is also held off the body's own outline.
        pa = [(math.atan2(py - cy, px), math.hypot(px, py - cy)) for px, py in pts]
        def scale(th):
            el = rx * ry / math.hypot(ry * math.cos(th), rx * math.sin(th))
            near = [d for a, d in pa if abs((a - th + math.pi) % (2 * math.pi) - math.pi) < 2.5 * math.pi / n]
            return max(1.0, (max(near) + 0.016 + lx + prm['flare'] * t ** 1.3) / el) if near else 1.0
        fade = min(1.0, max(0.0, (t - 0.04) / 0.35)); fade = fade * fade * (3 - 2 * fade)
        # the front needs room for the thighs to flex forward at the hip (a child shifting its weight, a step): the capsules that js/sim/bodyfit.js fitLegs
        # holds the cloth off start at the hip joint, and the top of a flexed thigh came through the front a hand's width under the waistband (2026-11-07)
        fe = 0.015 * min(1.0, t / 0.25)
        def front(th): c = math.sin(th); return fe * c * c if c > 0 else 0.0   # sin(th) > 0: the front half (+y)
        base = [(rx * scale(2 * math.pi * i / n) + front(2 * math.pi * i / n), ry * scale(2 * math.pi * i / n) + front(2 * math.pi * i / n)) for i in range(n)]
        # cloth spans a hollow, it does not follow it in: following the outline, the ring dipped into the gap between the thighs at the front centre
        # (1 cm, every ring below the waistband) and the thighs came through there as the person moved (2026-11-07). So each ring is pushed out to its
        # own convex hull before the pleats go on.
        bp = [(ax * math.cos(2 * math.pi * i / n), ay * math.sin(2 * math.pi * i / n)) for i, (ax, ay) in enumerate(base)]
        hull = convex_hull_2d(bp)
        out = []
        for i in range(n):
            th = 2 * math.pi * i / n
            phi = ((th - math.pi / 2 + math.pi) % (2 * math.pi)) - math.pi          # 0 = front (+y after orient)
            off = 0.0
            if abs(phi) > prm['apron'] and prm['amp'] > 0:
                pp = (abs(phi) - prm['apron']) / (math.pi - prm['apron'] + 1e-9) * prm['npl']; fr = pp - math.floor(pp)
                off = prm['amp'] * (fr / 0.78 if fr < 0.78 else (1 - fr) / 0.22) * fade
            h = ray_to_hull(hull, th) / math.hypot(*bp[i])   # >= 1: how far out the hull is along this direction
            out.append(Vector(((base[i][0] * h + off - inner) * math.cos(th), cy + (base[i][1] * h + off - inner) * math.sin(th), z)))
        return out
    zr = lambda i: zt + (zh - zt) * i / (NR - 1)
    for i in range(NR): rings.append(ring_at(zr(i), i / (NR - 1), zup=None if i == 0 else zr(i - 1), zdn=None if i in (0, NR - 1) else zr(i + 1)))   # (the waistband stays snug)
    # cloth hangs from its widest point: below the seat a ring that follows the thighs' outline would tuck back in, and the kilt bulged at the seat and
    # narrowed again to the hem (seen from behind, 2026-11-07). So no ring is smaller than the one above it, direction by direction.
    ctr = lambda rg: (sum(p.x for p in rg) / len(rg), sum(p.y for p in rg) / len(rg))
    for r in range(1, NR):
        (ax, ay), (bx, by) = ctr(rings[r - 1]), ctr(rings[r])
        for i, p in enumerate(rings[r]):
            q = rings[r - 1][i]; d0 = math.hypot(q.x - ax, q.y - ay); d = math.hypot(p.x - bx, p.y - by)
            if d < d0: rings[r][i] = Vector((bx + (p.x - bx) * d0 / d, by + (p.y - by) * d0 / d, p.z))
    def shrink(rg, by_):   # the inside face of the hem / waistband: the outer ring, the cloth's thickness in
        cx, cy_ = ctr(rg); out = []
        for p in rg:
            d = math.hypot(p.x - cx, p.y - cy_); out.append(Vector((cx + (p.x - cx) * (d - by_) / d, cy_ + (p.y - cy_) * (d - by_) / d, p.z)))
        return out
    rings.append(shrink(rings[NR - 1], prm['thick'])); rings.append(shrink(rings[0], prm['thick']))
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap')
    vr = [[bm.verts.new(p) for p in rg] for rg in rings]
    tm = 0.96
    for r in range(len(vr) - 1):
        for i in range(n):
            j = (i + 1) % n
            f = bm.faces.new((vr[r][i], vr[r][j], vr[r + 1][j], vr[r + 1][i]))
            for l in f.loops:
                th = math.atan2(l.vert.co.y, l.vert.co.x)
                # unwrap across the seam relative to this face's first vertex
                th0 = math.atan2(f.verts[0].co.y, f.verts[0].co.x)
                while th - th0 > math.pi: th -= 2 * math.pi
                while th - th0 < -math.pi: th += 2 * math.pi
                l[uvl].uv = (th * 0.17 / tm, l.vert.co.z / tm)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    mat = tartan_material(kd['tart']) if 'tart' in kd else solid_material('skirt_' + kd.get('col', '#303030'), hex_rgb(kd.get('col', '#303030')))
    new_part(person, 'kilt', bm, mat, kilt_weights(zt, zh, prm['wmax'], person['sl']))
    person['kilt_zt'] = zt; person['kilt_zh'] = zh; person['kilt_wmax'] = prm['wmax']
    return zt, zh

def build_belt_sporran(person, kd, zt):
    import bmesh
    human = person['human']; H = person['spec']['H']; k = H / 1.75
    xmn, xmx, ymn, ymx = waist_slab(person, zt)   # the same measure as the kilt's waistband, which the belt sits on
    if kd.get('belt', True):
        bm = bmesh.new(); rings = []
        for z, ex in ((zt + 0.032 * k, 0.012), (zt - 0.006 * k, 0.012)):
            rx = max(abs(xmn), abs(xmx)) + 0.026 + ex - 0.012; ry = (ymx - ymn) / 2 + 0.024; cy = (ymx + ymn) / 2
            rings.append([bm.verts.new((rx * math.cos(2 * math.pi * i / 36), cy + ry * math.sin(2 * math.pi * i / 36), z)) for i in range(36)])
        for i in range(36): bm.faces.new((rings[0][i], rings[0][(i + 1) % 36], rings[1][(i + 1) % 36], rings[1][i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        new_part(person, 'belt', bm, solid_material('belt', hex_rgb('#2a1a12'), 0.55), lambda co: [('pelvis', 0.6), ('spine_01', 0.4)])
    if kd.get('sporran'):
        bm = bmesh.new()
        zc = zt - 0.21 * k
        # hung on the kilt's own front, its back 6 mm clear of the cloth: the kilt is held off the body by a measured, eased amount (build_skirt), so a fixed
        # distance off the body put the sporran inside it (the boy's, 2026-11-07)
        kilt = next(o for o in person.get('extra', []) if o.name.startswith('kilt'))
        fr = {}   # the kilt's front profile: per ring height, its front-most point near the centre line (an adult's rings are ~8 cm apart: interpolate)
        for v in kilt.data.vertices:
            if abs(v.co.x) < 0.03 and v.co.y > 0: zk = round(v.co.z, 4); fr[zk] = max(fr.get(zk, 0.0), v.co.y)
        zk = sorted(fr); lo = max([z_ for z_ in zk if z_ <= zc], default=zk[0]); hi = min([z_ for z_ in zk if z_ >= zc], default=zk[-1])
        yk = fr[lo] if hi == lo else fr[lo] + (fr[hi] - fr[lo]) * (zc - lo) / (hi - lo)
        yfront = yk + 0.024 * k + 0.006
        for (cx, cy, cz, rx, ry, rz, col) in ((0, yfront, zc, 0.055 * k, 0.024 * k, 0.078 * k, '#5b4a3a'), (0, yfront + 0.010, zc + 0.043 * k, 0.044 * k, 0.018 * k, 0.030 * k, '#b8bcc4')):
            bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=1.0, matrix=Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((rx, ry, rz, 1.0)))
        bm.faces.ensure_lookup_table()
        for tx in (-0.03, -0.015, 0.0, 0.015, 0.03):
            for z_ in (zc - 0.06 * k, zc - 0.11 * k):
                bm.verts.new((tx * k, yfront + 0.006, z_))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        # it moves with the cloth it hangs on: the kilt's own weights at the sporran's centre, the same for every vertex (rigid). With weights of its own
        # (mostly pelvis) the kilt swung forward over a flexed thigh and the sporran was left behind inside it (2026-11-07)
        ws = kilt_weights(zt, person['kilt_zh'], person['kilt_wmax'], person['sl'])(Vector((0.0, yfront, zc)))
        new_part(person, 'sporran', bm, solid_material('sporran', hex_rgb('#5b4a3a'), 0.9), lambda co: ws)

def build_hose(person, kd, zh):
    import bmesh
    human = person['human']; rig = person['rig']; H = person['spec']['H']; k = H / 1.75
    colr, cuff = kd['hose']; bn = rig.data.bones
    bm = bmesh.new(); cb = bmesh.new(); seg = 18
    knee_z = bn['calf_l'].head_local.z; ankle_z = bn['foot_l'].head_local.z
    ztop = zh + 0.03; zbot = ankle_z + 0.06 * k
    for sn in ('l', 'r'):
        kh = bn['calf_' + sn].head_local; ah = bn['foot_' + sn].head_local; side = 1 if (kh.x > 0) else -1
        def ctr(z):
            # centred on the leg itself, not on the bone: the calf muscle sits behind the calf bone and the kneecap in front of it, so a ring round
            # the bone let the knee and calf out through the back and front of the cuff (7-11 mm off centre on the children). Where the clothes
            # left no skin to measure (a suit's leg mask), the bone axis and an average leg radius.
            t = max(0.0, min(1.0, (kh.z - z) / max(1e-6, kh.z - ah.z)))
            bx, by, br = kh.x + (ah.x - kh.x) * t, kh.y + (ah.y - kh.y) * t, 0.066 * k - 0.024 * k * t
            s = slab(human, z, 0.012, side, need=6)
            if not s: return bx, by, br
            return (s[0] + s[1]) / 2, (s[2] + s[3]) / 2, max(br * 0.85, (s[1] - s[0]) / 2, (s[3] - s[2]) / 2 / 1.05)
        rings = []; crings = []
        NZ = 8
        for i in range(NZ):
            z = ztop + (zbot - ztop) * i / (NZ - 1); cx, cy, r = ctr(z)
            rings.append([bm.verts.new((cx + (r + 0.004) * math.cos(2 * math.pi * j / seg), cy + (r + 0.004) * 1.05 * math.sin(2 * math.pi * j / seg), z)) for j in range(seg)])
        for i, z in enumerate((knee_z - 0.012 * k, knee_z - 0.060 * k)):
            cx, cy, r = ctr(z)
            crings.append([cb.verts.new((cx + (r + 0.010) * math.cos(2 * math.pi * j / seg), cy + (r + 0.010) * 1.05 * math.sin(2 * math.pi * j / seg), z)) for j in range(seg)])
        for r_ in range(NZ - 1):
            for j in range(seg): bm.faces.new((rings[r_][j], rings[r_][(j + 1) % seg], rings[r_ + 1][(j + 1) % seg], rings[r_ + 1][j]))
        for j in range(seg): cb.faces.new((crings[0][j], crings[0][(j + 1) % seg], crings[1][(j + 1) % seg], crings[1][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.recalc_face_normals(cb, faces=cb.faces[:])
    sl = person['sl']
    def lw(co):
        s_ = 'l' if co.x * sl > 0 else 'r'
        t = max(0.0, min(1.0, (co.z - knee_z) / 0.12))
        return [('calf_' + s_, 1.0 - 0.5 * t), ('thigh_' + s_, 0.5 * t)] if co.z > ankle_z + 0.12 else [('calf_' + s_, 0.75), ('foot_' + s_, 0.25)]
    new_part(person, 'hose', bm, solid_material('hose_' + colr, hex_rgb(colr), 0.95), lw)
    new_part(person, 'hose_cuff', cb, solid_material('hose_cuff_' + cuff, hex_rgb(cuff), 0.9), lw)
    # The leg skin inside the hose is never meant to be seen, but the hose is a closed tube across the knee: when the knee bends the kneecap and calf came out
    # through it (and the rest-pose tuck in tools/people_skinfit.py cannot follow a bend). Delete it, as the MakeHuman clothes' own masks do under every
    # garment: 1.5 cm inside each open end, legs only (an arm or a hand passing at that height is left alone).
    leg = [vg.index for vg in human.vertex_groups if vg.name.startswith(('thigh_', 'calf_', 'foot_'))]
    lim = abs(human.get('_thx', 0.1)) + 0.085
    bmh = bmesh.new(); bmh.from_mesh(human.data); dl = bmh.verts.layers.deform.verify()
    kill = [v for v in bmh.verts if zbot + 0.015 < v.co.z < ztop - 0.015 and abs(v.co.x) < lim and sum(w for g, w in v[dl].items() if g in leg) > 0.5]
    bmesh.ops.delete(bmh, geom=kill, context='VERTS'); bmh.to_mesh(human.data); bmh.free()
    print('hose: removed %d leg skin vertices under the hose' % len(kill))

def build_sash(person, tid):
    import bmesh
    human = person['human']; rig = person['rig']; H = person['spec']['H']; k = H / 1.75
    bn = rig.data.bones
    zsh = bn['clavicle_l'].head_local.z; zhip = bn['pelvis'].head_local.z + 0.02
    pts = []
    for fz, side_x, fy in ((0.0, 0.55, 0.0), (0.10, 0.30, 1.0), (0.28, 0.0, 1.0), (0.48, -0.55, 0.9), (0.70, -1.0, 0.3)):
        z = zsh + 0.035 - (zsh - zhip) * (fz / 0.7) * 1.0
        xmn, xmx, ymn, ymx = slab(human, z, 0.02)
        cx = (xmn + xmx) / 2; rx = (xmx - xmn) / 2; cy = (ymx + ymn) / 2; ry = (ymx - ymn) / 2
        pts.append(Vector((cx + side_x * rx * 0.75, cy + ry * fy + 0.016 * fy if fy > 0 else cy, z)))
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); w = 0.036 * k
    L = []; R = []; thick = 0.006
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        out = Vector((p.x, p.y - cy, 0)).normalized()
        side = t.cross(out).normalized() if t.cross(out).length > 1e-6 else Vector((1, 0, 0))
        L.append(bm.verts.new(p - side * w)); R.append(bm.verts.new(p + side * w))
    for i in range(len(pts) - 1):
        f = bm.faces.new((L[i], R[i], R[i + 1], L[i + 1]))
        for l in f.loops: l[uvl].uv = (l.vert.co.x / 0.6, l.vert.co.z / 0.6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    zs = [p.z for p in pts]
    def sw(co):
        t = max(0.0, min(1.0, (co.z - zhip) / max(1e-3, zsh - zhip)))
        return [('spine_03', t), ('spine_01', 1 - t)]
    new_part(person, 'sash', bm, tartan_material(tid), sw)

# ------------------------------------------------------------------ batch 2 (2026-11-07): Lycra, baggy jeans, caps and the top hat. No CC0/CC-BY MakeHuman asset fits
# these, so they are made here, fitted to the person as the kilt is.
def paint_lycra(person, kind, colr, loose=None):
    """Lycra leggings or bike shorts: the body's own skin from the waist down to the ankle (leggings) or to mid-thigh (shorts) gets a cloth material.
    Skin-tight by construction, so nothing can come through it, and nothing is drawn over it to fit. The arms are left as skin: a hand hangs beside the thigh."""
    human = person['human']; bn = person['rig'].data.bones; k = person['spec']['H'] / 1.75
    hip = bn['thigh_l'].head_local.z; knee = bn['calf_l'].head_local.z
    z_hi = bn['pelvis'].head_local.z + 0.11 * k
    z_lo = bn['foot_l'].head_local.z + 0.035 * k if kind == 'leggings' else hip - (loose[0] if loose else 0.42) * (hip - knee)
    # cut the skin along the two edges first, so they are straight rather than the stair-step of whole faces (the new vertices' weights and UVs interpolate)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(human.data)
    for z in (z_lo, z_hi):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=(0, 0, z), plane_no=(0, 0, 1))
    bm.to_mesh(human.data); bm.free(); human.data.update()
    arm = {vg.index for vg in human.vertex_groups if vg.name.startswith(ARM_BONES)}
    inside = [z_lo - 1e-4 < v.co.z < z_hi + 1e-4 and sum(g.weight for g in v.groups if g.group in arm) < 0.3 for v in human.data.vertices]
    mat = solid_material(('cloth_shorts_' if loose else 'cloth_lycra_') + colr.lstrip('#'), hex_rgb(colr), 0.86 if loose else 0.42)
    human.data.materials.append(mat); slot = len(human.data.materials) - 1
    n = 0
    for p_ in human.data.polygons:
        if all(inside[i] for i in p_.vertices): p_.material_index = slot; n += 1
    # the decimation (budget_and_join) collapsed edges across the new hem and left it a zigzag again: weight 0 = kept (Blender adds
    # length * (2 - w1 - w2) * factor to an edge's collapse cost), so the vertices on the hem are 0 and every other vertex 1
    mats = {}
    for p_ in human.data.polygons:
        for i in p_.vertices: mats.setdefault(i, set()).add(p_.material_index == slot)
    vg = human.vertex_groups.new(name='keepW')
    vg.add([i for i, m in mats.items() if len(m) == 1], 1.0, 'REPLACE')
    print('lycra %s: %d body faces, %d hem vertices kept' % (kind, n, sum(1 for m in mats.values() if len(m) == 2)))
    if loose: loose_layer(human, slot, z_lo, z_hi, loose[1] * k, vg)

def loose_layer(human, slot, z_lo, z_hi, off, keep):
    """Loose shorts (denim, chino): a second layer of the painted faces, pushed out along the normals by `off`, tapering to nothing over the 5 cm under the
    waist so it closes there. The painted skin stays underneath as the lining, so nothing can come through and looking up the leg shows cloth. The copy
    keeps the skin's weights. Its open hem is kept by the decimation (weight 0 in keepW), like the painted hem."""
    import bmesh
    bm = bmesh.new(); bm.from_mesh(human.data); bm.normal_update()
    faces = [f for f in bm.faces if f.material_index == slot]
    nrm = {}
    for f in faces:
        for v in f.verts: nrm[v] = v.normal.copy()
    r = bmesh.ops.duplicate(bm, geom=faces)
    vmap = r['vert_map']; new = []
    for v, n in nrm.items():
        nv = vmap[v]; t = min(1.0, max(0.0, (z_hi - v.co.z) / 0.05)); t = t * t * (3 - 2 * t)
        n2 = Vector((n.x, n.y, 0.0)); n2 = n2.normalized() if n2.length > 0.2 else n
        nv.co = v.co + n2 * off * t; new.append(nv)
    bm.verts.index_update(); hem = [v.index for v in new if v.is_boundary]; allnew = [v.index for v in new]
    bm.to_mesh(human.data); bm.free(); human.data.update()
    keep.add(allnew, 1.0, 'REPLACE'); keep.add(hem, 0.0, 'REPLACE')
    print('loose shorts: %d vertices, %d on the hem' % (len(allnew), len(hem)))

def widen_jeans(person, amt):
    """baggy jeans: elvs_jeans_straight_leg with each leg pushed out from its own axis, nothing at the crotch and amt (a fraction of the leg's radius)
    at the hem. The skin under the jeans is already deleted by the jeans' own mask, so a wider leg cannot let anything through."""
    bn = person['rig'].data.bones; sl = person['sl']
    crotch = bn['thigh_l'].head_local.z - 0.06 * person['spec']['H'] / 1.75; ankle = bn['foot_l'].head_local.z
    def axis(s, z):   # the leg bone axis at height z: hip -> knee -> ankle
        a, b, c = bn['thigh_' + s].head_local, bn['calf_' + s].head_local, bn['foot_' + s].head_local
        p, q = (a, b) if z > b.z else (b, c)
        t = max(0.0, min(1.0, (p.z - z) / max(1e-6, p.z - q.z)))
        return p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t
    for o, role, _ in person['parts']:
        if role != 'cloth' or 'jeans' not in o.name.lower(): continue
        for v in o.data.vertices:
            c = v.co
            if c.z >= crotch: continue
            t = min(1.0, (crotch - c.z) / max(1e-6, crotch - ankle)) ** 0.7
            cx, cy = axis('l' if c.x * sl > 0 else 'r', c.z)
            f = 1.0 + amt * t
            c.x = cx + (c.x - cx) * f; c.y = cy + (c.y - cy) * f
        o.data.update()
        print('baggy: widened', o.name)

def tuck_waist(person, bottom, top):
    """the jeans' waistband (belt loops, a light label) stood out through a sweater or loose tee worn over it: pull the bottom garment in towards the body's
    axis wherever the top hangs over it, 1.5 cm at most, ramped in over the 2.5 cm above the top's hem. The skin there is deleted by both garments' masks."""
    bo = [o for o, r, _ in person['parts'] if r == 'cloth' and bottom in o.name]
    to = [o for o, r, _ in person['parts'] if r == 'cloth' and top in o.name]
    if not bo or not to: print('tuck: missing', bottom, top); return
    arm = [vg.index for vg in to[0].vertex_groups if vg.name.startswith(ARM_BONES)]
    lim = abs(person['human'].get('_thx', 0.1)) + 0.085
    hem = min(v.co.z for v in to[0].data.vertices if abs(v.co.x) < lim and sum(g.weight for g in v.groups if g.group in arm) < 0.3)
    bn = person['rig'].data.bones; cx = 0.0; cy = (bn['pelvis'].head_local.y + bn['spine_01'].head_local.y) / 2
    n = 0
    for v in bo[0].data.vertices:
        c = v.co
        if c.z <= hem: continue
        dx, dy = c.x - cx, c.y - cy; r = math.hypot(dx, dy)
        if r < 1e-6: continue
        pull = min(0.015, 0.4 * r) * min(1.0, (c.z - hem) / 0.025)
        c.x -= dx / r * pull; c.y -= dy / r * pull; n += 1
    bo[0].data.update()
    print('tuck: %s under %s, %d vertices above the hem at %.3f' % (bottom, top, n, hem))

def head_fit(person):
    """band height (just above the brows), crown height and the measured outline of head + hair between them, for a hat to go over"""
    human = person['human']; k = person['spec']['H'] / 1.75
    brows = [o for o, r, _ in person['parts'] if r == 'brows'][0]
    hair = [o for o, r, _ in person['parts'] if r == 'hair']
    zb = max(v.co.z for v in brows.data.vertices) + 0.018 * k
    ztop = max(v.co.z for o in [human] + hair for v in o.data.vertices)
    def ring(z, half):
        s = slab(human, z, half, over=hair, need=6)
        if not s: return None
        return (s[0] + s[1]) / 2, (s[2] + s[3]) / 2, (s[1] - s[0]) / 2, (s[3] - s[2]) / 2
    return zb, ztop, ring, k

def _ellipse(bm, cx, cy, rx, ry, z, seg):
    return [bm.verts.new((cx + rx * math.cos(2 * math.pi * j / seg), cy + ry * math.sin(2 * math.pi * j / seg), z)) for j in range(seg)]

def _wall(bm, lo, hi):   # quads between two rings of equal length, wound to face outward (rings run anticlockwise seen from above)
    n = len(lo)
    for j in range(n): bm.faces.new((lo[j], lo[(j + 1) % n], hi[(j + 1) % n], hi[j]))

def _closed_strip(bm, sections):
    """a closed loop of 4-vertex cross-sections (a brim, a peak's edge): quads between consecutive sections, normals made consistent afterwards"""
    fs = []
    n = len(sections)
    for i in range(n):
        a, b = sections[i], sections[(i + 1) % n]
        for e in range(4): fs.append(bm.faces.new((a[e], a[(e + 1) % 4], b[(e + 1) % 4], b[e])))
    return fs

def head_weights(co): return [('head', 1.0)]

FABRIC_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fabrics')   # felt.png, tweed.png: tileable cloth, made with an image model for this project

def fabric_material(name, fabric, colr, rough):
    """a made hat's cloth: tools/fabrics/<fabric>.png. felt is grey, lifted to a mean of 0.8 and tinted to colr (load_image lift, as grey hair);
    tweed keeps its own browns (colr ignored)"""
    tint = None if fabric == 'tweed' else tuple(lin(c) for c in hex_rgb(colr))
    return make_material('cloth_' + name + '_' + fabric + ('' if tint is None else '_' + colr.lstrip('#')), os.path.join(FABRIC_DIR, fabric + '.png'), None,
                         rough=rough, spec=0.2, maxpx=256, tint=tint, lift=tint is not None)

def wrap_uv(bm, cx, cy, tile):
    """UVs for a made hat: round the head (arc length / tile) on the walls, straight down (x, y / tile) on faces that look up or down; tile = metres per repeat"""
    uvl = bm.loops.layers.uv.get('UVMap') or bm.loops.layers.uv.new('UVMap'); bm.normal_update()   # the body's map name: another name joins as a second map (TEXCOORD_1)
    for f in bm.faces:
        if abs(f.normal.z) > 0.7:
            for l in f.loops: l[uvl].uv = ((l.vert.co.x - cx) / tile, (l.vert.co.y - cy) / tile)
            continue
        r = sum(math.hypot(v.co.x - cx, v.co.y - cy) for v in f.verts) / len(f.verts)
        th0 = math.atan2(f.verts[0].co.y - cy, f.verts[0].co.x - cx)
        for l in f.loops:
            th = math.atan2(l.vert.co.y - cy, l.vert.co.x - cx)
            while th - th0 > math.pi: th -= 2 * math.pi
            while th - th0 < -math.pi: th += 2 * math.pi
            l[uvl].uv = (th * r / tile, l.vert.co.z / tile)

def build_cap(person, colr, beret=False, fabric=None):
    """a baseball cap: a crown that follows the head + hair outline up from the band, and a peak at the front (+y). beret: no peak; the top ring
    is let out 25 % and the crown raised, so the soft top overhangs the band"""
    import bmesh
    zb, ztop, ring, k = head_fit(person)
    # Rings packed towards the top (sine spacing), the last one level with the top of the hair. Each is as wide as everything above the ring
    # below it, so the wall between two rings clears all the hair at those heights; a crown narrowing to a point above the last measured ring let
    # the top of the hair through.
    seg = 20; NZ = 6; zc = ztop + 0.006
    bm = bmesh.new(); rings = []
    zs = [zb + (zc - zb) * math.sin(math.pi / 2 * i / (NZ - 1)) for i in range(NZ)]
    base = ring((zb + zs[1]) / 2, (zs[1] - zb) / 2 + 0.004)
    for i in range(NZ):
        a_ = zs[max(0, i - 1)]
        r = ring((a_ + zc) / 2, (zc - a_) / 2 + 0.004) or base
        cx, cy, rx, ry = r
        g = 1.0 + (0.25 * (i / (NZ - 1)) ** 2 if beret else 0.0)
        rings.append(_ellipse(bm, cx, cy, (rx * 1.03 + 0.006) * g, (ry * 1.03 + 0.006) * g, zs[i], seg))
    for i in range(NZ - 1): _wall(bm, rings[i], rings[i + 1])
    cx, cy = base[0], base[1]
    top = bm.verts.new((cx, cy, zc + (0.022 * k if beret else 0.006))); last = rings[-1]
    for j in range(seg): bm.faces.new((last[j], last[(j + 1) % seg], top))
    if beret:
        if fabric: wrap_uv(bm, cx, cy, 0.09)
        new_part(person, 'beret', bm, fabric_material('beret', fabric, colr, 0.95) if fabric else solid_material('cloth_beret_' + colr.lstrip('#'), hex_rgb(colr), 0.95), head_weights); return
    # peak: the front half of the band, reaching 7 cm forward, slightly down; 5 mm thick
    _, _, rx, ry = base; rx = rx * 1.03 + 0.006; ry = ry * 1.03 + 0.006; L = 0.072 * k
    secs = []; pts = []
    for i in range(13):
        th = math.radians(15 + 150 * i / 12)          # 15 .. 165 degrees: the front, +y
        ix, iy = cx + rx * math.cos(th), cy + ry * math.sin(th)
        reach = L * max(0.0, math.sin(th)) ** 1.5
        pts.append(((ix, iy, zb + 0.004), (ix + 0.25 * reach * math.cos(th), iy + reach, zb - 0.010 * k)))
    for (ix, iy, iz), (ox, oy, oz) in pts:
        secs.append([bm.verts.new((ix, iy, iz)), bm.verts.new((ox, oy, oz)), bm.verts.new((ox, oy, oz - 0.005)), bm.verts.new((ix, iy, iz - 0.005))])
    fs = []
    for i in range(len(secs) - 1):
        a, b = secs[i], secs[i + 1]
        for e in range(4): fs.append(bm.faces.new((a[e], a[(e + 1) % 4], b[(e + 1) % 4], b[e])))
    fs.append(bm.faces.new(secs[0][::-1])); fs.append(bm.faces.new(secs[-1]))
    bmesh.ops.recalc_face_normals(bm, faces=fs)
    if fabric: wrap_uv(bm, cx, cy, 0.09)
    new_part(person, 'cap', bm, fabric_material('cap', fabric, colr, 0.85) if fabric else solid_material('cloth_cap_' + colr.lstrip('#'), hex_rgb(colr), 0.85), head_weights)

def build_tophat(person, colr, fabric=None):
    """the one top hat: a slightly flared crown over the head + hair outline, a ribbon band, and a brim curled up at the sides"""
    import bmesh
    zb, ztop, ring, k = head_fit(person)
    # the crown is a cylinder, so it must clear the widest the head + hair gets anywhere above the band
    cx, cy, rx, ry = ring((zb + ztop) / 2, (ztop - zb) / 2 + 0.004)
    rx = rx * 1.03 + 0.008; ry = ry * 1.03 + 0.008
    seg = 24; Hc = 0.165 * k; z0 = zb - 0.004
    bm = bmesh.new()
    lo = _ellipse(bm, cx, cy, rx, ry, z0, seg); hi = _ellipse(bm, cx, cy, rx * 1.07, ry * 1.07, z0 + Hc, seg)
    _wall(bm, lo, hi)
    top = bm.verts.new((cx, cy, z0 + Hc))
    for j in range(seg): bm.faces.new((hi[j], hi[(j + 1) % seg], top))
    secs = []
    for j in range(seg):
        th = 2 * math.pi * j / seg; c_, s_ = math.cos(th), math.sin(th)
        curl = 0.022 * k * abs(c_) ** 2                  # up at the sides
        wx, wy = rx + 0.050 * k, ry + 0.058 * k
        secs.append([bm.verts.new((cx + (rx - 0.002) * c_, cy + (ry - 0.002) * s_, z0 + 0.004)), bm.verts.new((cx + wx * c_, cy + wy * s_, z0 + curl + 0.002)),
                     bm.verts.new((cx + wx * c_, cy + wy * s_, z0 + curl - 0.002)), bm.verts.new((cx + (rx - 0.002) * c_, cy + (ry - 0.002) * s_, z0 - 0.002))])
    fs = _closed_strip(bm, secs)
    bmesh.ops.recalc_face_normals(bm, faces=fs)
    if fabric: wrap_uv(bm, cx, cy, 0.09)
    new_part(person, 'tophat', bm, fabric_material('tophat', fabric, colr, 0.5) if fabric else solid_material('cloth_tophat_' + colr.lstrip('#'), hex_rgb(colr), 0.5), head_weights)
    bb = bmesh.new()
    blo = _ellipse(bb, cx, cy, rx * 1.004 + 0.0015, ry * 1.004 + 0.0015, z0 + 0.004, seg); bhi = _ellipse(bb, cx, cy, rx * 1.012 + 0.0015, ry * 1.012 + 0.0015, z0 + 0.032 * k, seg)
    _wall(bb, blo, bhi)
    new_part(person, 'tophat_band', bb, solid_material('cloth_tophat_band', hex_rgb('#4a1420'), 0.6), head_weights)

def build_fedora(person, colr, fabric=None):
    """a fedora, our own mesh (people review 4: the CC0 fedora01 decimated into a crumpled grey shard through the hair): a low crown narrowing to a
    pinched top with a front dent, a band, and a brim snapped down at the front and back, up at the sides"""
    import bmesh
    zb, ztop, ring, k = head_fit(person)
    cx, cy, rx, ry = ring((zb + ztop) / 2, (ztop - zb) / 2 + 0.004)
    rx = rx * 1.03 + 0.008; ry = ry * 1.03 + 0.008
    seg = 24; Hc = 0.122 * k; z0 = zb - 0.002
    bm = bmesh.new()
    lo = _ellipse(bm, cx, cy, rx, ry, z0, seg); hi = _ellipse(bm, cx, cy, rx * 0.94, ry * 0.96, z0 + Hc, seg)
    for j, v in enumerate(hi):   # the crease along the top and the pinch at the front
        th = 2 * math.pi * j / seg; c_, s_ = math.cos(th), math.sin(th)
        v.co.z -= 0.008 * k * abs(c_) ** 4 + 0.008 * k * max(0.0, s_) ** 6
    _wall(bm, lo, hi)
    top = bm.verts.new((cx, cy, z0 + Hc - 0.010 * k))
    for j in range(seg): bm.faces.new((hi[j], hi[(j + 1) % seg], top))
    secs = []
    for j in range(seg):
        th = 2 * math.pi * j / seg; c_, s_ = math.cos(th), math.sin(th)
        curl = 0.012 * k * c_ ** 2 - 0.010 * k * s_ ** 2   # up at the sides, snapped down at front and back
        wx, wy = rx + 0.048 * k, ry + 0.056 * k
        secs.append([bm.verts.new((cx + (rx - 0.002) * c_, cy + (ry - 0.002) * s_, z0 + 0.004)), bm.verts.new((cx + wx * c_, cy + wy * s_, z0 + curl + 0.002)),
                     bm.verts.new((cx + wx * c_, cy + wy * s_, z0 + curl - 0.002)), bm.verts.new((cx + (rx - 0.002) * c_, cy + (ry - 0.002) * s_, z0 - 0.002))])
    fs = _closed_strip(bm, secs)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if fabric: wrap_uv(bm, cx, cy, 0.09)
    new_part(person, 'fedora', bm, fabric_material('fedora', fabric, colr, 0.6) if fabric else solid_material('cloth_fedora_' + colr.lstrip('#'), hex_rgb(colr), 0.6), head_weights)
    bb = bmesh.new()
    blo = _ellipse(bb, cx, cy, rx * 1.004 + 0.0015, ry * 1.004 + 0.0015, z0 + 0.004, seg); bhi = _ellipse(bb, cx, cy, rx * 0.985 + 0.0015, ry * 0.99 + 0.0015, z0 + 0.026 * k, seg)
    _wall(bb, blo, bhi)
    new_part(person, 'fedora_band', bb, solid_material('cloth_fedora_band', hex_rgb('#1a1412'), 0.6), head_weights)

# ------------------------------------------------------------------ batch 4 (2026-11-14): a string vest, tattoos, bagpipes. All our own drawings and meshes.
GEN = os.path.join(SCRATCH, 'gen')

def _font(px):
    from PIL import ImageFont
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',):
        if os.path.exists(f): return ImageFont.truetype(f, px)
    return ImageFont.load_default(size=px)

def net_texture():
    """An off-white diamond net with solid bound edges is not knowable from the garment's UVs, so it is net all over: strings 3 px wide every 20 px, holes between."""
    from PIL import Image, ImageDraw
    os.makedirs(GEN, exist_ok=True); path = os.path.join(GEN, 'stringvest.png')
    if os.path.exists(path): return path
    n = 1024; im = Image.new('RGBA', (n, n), (236, 230, 214, 0)); d = ImageDraw.Draw(im)
    for i in range(-n, 2 * n, 20):
        d.line([(i, 0), (i + n, n)], fill=(236, 230, 214, 255), width=4); d.line([(i, 0), (i - n, n)], fill=(226, 219, 200, 255), width=4)
    im.save(path); return path

INK = (24, 42, 58, 255)
def tattoo_art(kind):
    """Tattoo drawings, 512 x 256, ink on nothing (alpha-tested). u runs ALONG the limb (so lettering reads down the arm), v round it."""
    from PIL import Image, ImageDraw
    os.makedirs(GEN, exist_ok=True); path = os.path.join(GEN, 'tattoo_' + kind + '.png')
    if os.path.exists(path): return path
    W, Hh = 512, 256; im = Image.new('RGBA', (W, Hh), INK[:3] + (0,)); d = ImageDraw.Draw(im)
    def text(xy, t, px, anchor='mm'): d.text(xy, t, font=_font(px), fill=INK, anchor=anchor)
    if kind == 'flange':
        # the masthead of this site's spoof newspaper, and where to read it
        text((256, 78), 'THE DAILY FLANGE', 50); d.line((14, 128, 498, 128), fill=INK, width=8)
        text((256, 184), '0x4d44.github.io/news', 40)
    elif kind == 'mum':
        d.polygon([(256, 236), (120, 110), (140, 50), (200, 30), (256, 80), (312, 30), (372, 50), (392, 110)], outline=INK, width=8)
        d.rectangle((90, 108, 422, 164), fill=(0, 0, 0, 0), outline=INK, width=6); text((256, 136), 'MAW', 46)
    elif kind == 'anchor':
        d.ellipse((226, 14, 286, 74), outline=INK, width=9); d.line((256, 74, 256, 228), fill=INK, width=12); d.line((196, 104, 316, 104), fill=INK, width=10)
        d.arc((146, 108, 366, 236), 20, 160, fill=INK, width=12); d.polygon([(136, 150), (170, 196), (128, 200)], fill=INK); d.polygon([(376, 150), (342, 196), (384, 200)], fill=INK)
    elif kind == 'thistle':
        d.ellipse((216, 112, 296, 196), fill=INK)
        for i in range(-5, 6): d.line((256 + i * 7, 122, 256 + i * 17, 26), fill=INK, width=5)
        d.line((256, 196, 256, 250), fill=INK, width=8)
        d.polygon([(256, 226), (196, 196), (170, 214), (214, 240)], fill=INK); d.polygon([(256, 226), (316, 196), (342, 214), (298, 240)], fill=INK)
    elif kind == 'glesga':
        text((256, 84), 'GLESGA', 96); d.line((40, 150, 472, 150), fill=INK, width=8); text((256, 200), 'PEOPLE MAKE GLASGOW', 38)
    elif kind == 'band':
        for x in range(0, W, 64):
            d.polygon([(x, 128), (x + 32, 40), (x + 64, 128), (x + 32, 216)], outline=INK, width=9); d.ellipse((x + 22, 118, x + 42, 138), fill=INK)
        d.line((0, 28, W, 28), fill=INK, width=8); d.line((0, 228, W, 228), fill=INK, width=8)
    elif kind == 'swallow':
        d.polygon([(60, 60), (250, 120), (452, 40), (330, 150), (470, 230), (260, 170), (150, 236), (190, 150)], fill=INK); d.ellipse((230, 110, 250, 130), fill=(0, 0, 0, 0))
    else: raise ValueError(kind)
    blank = Image.new('RGBA', (W, Hh), INK[:3] + (0,))
    if kind in ('anchor', 'mum', 'thistle', 'swallow'):   # a picture stands upright on the limb: its top to the left edge (u = 0, the shoulder / elbow end)
        blank.paste(im.resize((Hh, Hh), Image.LANCZOS).rotate(90), ((W - Hh) // 2, 0)); im = blank
    elif kind in ('flange', 'glesga'):                     # lettering: a margin, or the first and last letters fall off the ends of the decal
        blank.paste(im.resize((W * 13 // 16, Hh * 13 // 16), Image.LANCZOS), (W * 3 // 32, Hh * 3 // 32)); im = blank
    im.save(path); return path

def build_tattoo(person, bone, kind, t0=0.22, t1=0.82, face=0.0, width=150.0, flip=False):
    """A tattoo as a decal: the skin faces of one limb segment, copied 2 mm proud of the skin, with a drawing of our own (tattoo_art) mapped round the limb.
    A decal and not paint in the skin texture: MakeHuman's skin UVs give a forearm some 60 texels of a 1024 map, and lettering has to be read.
    bone: the limb segment (lowerarm_l, upperarm_r, calf_l ...); t0..t1: how far along it; face: where round the limb the drawing is centred, degrees from the
    limb's outward side (0 = outside, 90 = front); width: degrees round the limb it covers; flip: mirror the lettering's direction."""
    import bmesh
    if LOD: return          # the far-away model: nobody can see it, and it would cost triangles
    human = person['human']; rig = person['rig']; b = rig.data.bones[bone]
    h, tl = b.head_local.copy(), b.tail_local.copy(); ax = tl - h; ln = ax.length; ax.normalize()
    side = 1.0 if h.x > 0 else -1.0
    ref = Vector((side, 0, 0)); ref = (ref - ax * ref.dot(ax)).normalized(); fwd = Vector((0, 1, 0)); fwd = (fwd - ax * fwd.dot(ax) - ref * fwd.dot(ref)).normalized()
    gi = {vg.index: vg.name for vg in human.vertex_groups}; stem = bone.rsplit('_', 1)[0][:5]; sfx = bone[-2:]
    def par(v):
        r = v.co - h; t = r.dot(ax) / ln; rr = r - ax * r.dot(ax)
        if rr.length > 0.11: return None
        w = sum(g.weight for g in v.groups if gi[g.group].endswith(sfx) and gi[g.group].startswith(('upperarm', 'lowerarm', 'hand', 'thigh', 'calf', 'foot')))
        if w < 0.6: return None
        a = math.degrees(math.atan2(rr.dot(fwd), rr.dot(ref))) - face; a = (a + 180) % 360 - 180
        return t, a
    pr = {v.index: par(v) for v in human.data.vertices}
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); vmap = {}; src = {}
    human.data.update()
    for f in human.data.polygons:
        ps = [pr[i] for i in f.vertices]
        if any(q is None for q in ps) or not all(t0 <= q[0] <= t1 and abs(q[1]) <= width / 2 for q in ps): continue
        vs = []
        for i in f.vertices:
            if i not in vmap:
                v = human.data.vertices[i]; vmap[i] = bm.verts.new(v.co + v.normal * 0.002); src[vmap[i]] = i
            vs.append(vmap[i])
        try: nf = bm.faces.new(vs)
        except ValueError: continue
        for l, i in zip(nf.loops, f.vertices):
            t, a = pr[i]; u = (t - t0) / (t1 - t0); vv = 0.5 + a / width
            if sfx == '_l': vv = 1 - vv          # the angle runs the other way round a left limb: unmirrored, the lettering would read backwards
            l[uvl].uv = ((1 - u) if flip else u, vv if not flip else 1 - vv)
    if not bm.faces: print('tattoo: no bare skin on', bone, 'of', person['spec']['id']); bm.free(); return
    order = [src[v] for v in bm.verts]
    name = 'tattoo_' + kind + '_' + bone
    ob = new_part(person, name, bm, make_material('alpha_tattoo_' + kind, tattoo_art(kind), None, alpha=True, rough=0.6, spec=0.2, maxpx=512), lambda co: [])
    for vi, i in enumerate(order):
        for g in human.data.vertices[i].groups:
            nm = gi[g.group]
            if nm in ob.vertex_groups and g.weight > 1e-4: ob.vertex_groups[nm].add([vi], g.weight, 'REPLACE')
    print('tattoo: %s %s on %s, %d faces' % (person['spec']['id'], kind, bone, len(ob.data.polygons)))

def _tube(bm, a, b_, r0, r1=None, seg=10):
    import bmesh
    a = Vector(a); b_ = Vector(b_); d = b_ - a; L = d.length
    M = Matrix.Translation((a + b_) / 2) @ Vector((0, 0, 1)).rotation_difference(d.normalized()).to_matrix().to_4x4()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r0, radius2=r0 if r1 is None else r1, depth=L, matrix=M)

def build_vest(person, colr='#ff6a00'):
    """A hi-vis vest on a staff uniform (people review 5: 'staff with no hi-vis'), painted on to the work suit itself: the suit's mesh is cut along straight
    planes (across a little below the armpit, the two shoulder straps, the edges of a chest band and a waist band) and the faces inside the vest's shape take
    fluorescent orange or the silver band. Reviews 6-9: as a separate layer the vest tore, flapped off the shoulder and let the dungarees' straps and buckles
    through, however it was copied, cut or pushed out. Painted on, nothing is under it and nothing moves apart from the cloth."""
    import bmesh
    suit = next((o for o, r, _ in person['parts'] if r == 'cloth' and 'worksuit' in o.name.lower()), None)
    if suit is None: return
    bn = person['rig'].data.bones; k = person['spec']['H'] / 1.75
    z_lo = bn['pelvis'].head_local.z + 0.11; z_hi = bn['upperarm_l'].head_local.z + 0.22; z_pit = bn['upperarm_l'].head_local.z - 0.07 * k
    cx = bn['pelvis'].head_local.x; s_in, s_out = 0.075 * k, 0.15 * k
    zc = z_lo + 0.66 * (z_pit - z_lo); zw = z_lo + 0.18 * (z_pit - z_lo); hb = 0.022
    mw = suit.matrix_world.copy(); inv = mw.inverted()
    sm = bmesh.new(); sm.from_mesh(suit.data); dl = sm.verts.layers.deform.verify()
    arm = {g.index for g in suit.vertex_groups if any(w in g.name for w in ('upperarm', 'lowerarm', 'forearm', 'hand', 'neck', 'head'))}
    bmesh.ops.transform(sm, matrix=mw, verts=sm.verts[:])
    cuts = [((0, 0, z), (0, 0, 1)) for z in (z_lo, z_pit, zc - hb, zc + hb, zw - hb, zw + hb)] + [((cx + sg * w, 0, 0), (1, 0, 0)) for sg in (-1, 1) for w in (s_in, s_out)]
    for co, no in cuts:
        bmesh.ops.bisect_plane(sm, geom=sm.verts[:] + sm.edges[:] + sm.faces[:], dist=1e-5, plane_co=co, plane_no=no)
    base = len(suit.data.materials)
    n = 0
    for f in sm.faces:
        c = f.calc_center_median(); ax = abs(c.x - cx)
        if not (z_lo <= c.z <= z_hi and (c.z <= z_pit or s_in <= ax <= s_out)): continue
        if max(sum(w for g, w in v[dl].items() if g in arm) for v in f.verts) > 0.35: continue   # (the sleeves stay the shirt's)
        f.material_index = base + (1 if (abs(c.z - zc) < hb or abs(c.z - zw) < hb) else 0); n += 1
    bmesh.ops.transform(sm, matrix=inv, verts=sm.verts[:])
    sm.to_mesh(suit.data); sm.free(); suit.data.update()
    suit.data.materials.append(solid_material('cloth_hivis_' + colr.lstrip('#'), hex_rgb(colr), 0.55))
    suit.data.materials.append(solid_material('cloth_hivis_band', hex_rgb('#c8ccd0'), 0.3, 0.6))
    print('vest: %d suit faces painted' % n)

def build_pipes(person):
    """Great Highland bagpipes, carried as a piper walks with them when not playing: the bag under the left arm, three drones over the left shoulder, the
    blowpipe up by the collar, the chanter hanging in front. Our own mesh, rigid on the chest (spine_03) - the arms are not posed to hold it, and the left arm
    swings past the bag when the piper walks."""
    import bmesh
    rig = person['rig']; bn = rig.data.bones; k = person['spec']['H'] / 1.75
    sh = bn['upperarm_l'].head_local.copy(); sx = 1.0 if sh.x > 0 else -1.0
    s = slab(person['human'], sh.z - 0.20 * k, 0.02, 0, over=worn_over(person)) if True else None
    yfront = s[3] if s else sh.y + 0.12; half = (s[1] - s[0]) / 2 if s else 0.19
    bagc = Vector((sx * (half * 0.80), sh.y + 0.075 * k, sh.z - 0.25 * k))
    def P3(dx, dy, dz): return Vector((bagc.x + sx * dx * k, bagc.y + dy * k, bagc.z + dz * k))
    bag = bmesh.new()
    bmesh.ops.create_uvsphere(bag, u_segments=14, v_segments=9, radius=1.0, matrix=Matrix.Translation(bagc) @ Matrix.Rotation(math.radians(-25) * sx, 4, 'Y') @ Matrix.Diagonal((0.105 * k, 0.085 * k, 0.17 * k, 1.0)))
    for a, b_ in ((P3(0.02, 0.01, 0.10), P3(0.03, -0.035, 0.30)), (P3(-0.03, 0.02, 0.10), P3(-0.045, -0.02, 0.30)), (P3(0.0, -0.03, 0.10), P3(0.0, -0.09, 0.30)),   # the three drone stocks
                  (P3(-0.07, 0.06, 0.08), P3(-0.10, 0.07, 0.15)), (P3(-0.05, 0.06, -0.10), P3(-0.07, 0.085, -0.15))):                                        # blowpipe and chanter stocks
        _tube(bag, a, b_, 0.017 * k)
    bmesh.ops.recalc_face_normals(bag, faces=bag.faces[:])
    wood = bmesh.new(); ivory = bmesh.new()
    def drone(a, b_, r, rings):
        _tube(wood, a, b_, r * k, r * k * 0.9); d = Vector(b_) - Vector(a)
        for t in rings:
            c = Vector(a) + d * t; _tube(ivory, c - d.normalized() * 0.012 * k, c + d.normalized() * 0.012 * k, (r + 0.006) * k)
        top = Vector(b_); _tube(ivory, top - d.normalized() * 0.02 * k, top + d.normalized() * 0.012 * k, (r + 0.012) * k, (r + 0.016) * k)
    # (2026-11-15, people review 2: the tenor tops came up 9 cm from the middle of the head, so a head turned to the left went through them. The drones now lean
    #  out over the shoulder and back, the way pipes rest when carried: every top at least 0.2 m out from the middle line.)
    drone(P3(0.03, -0.035, 0.30), P3(0.12, -0.28, 0.93), 0.012, (0.02, 0.42, 0.72))    # bass
    drone(P3(-0.045, -0.02, 0.30), P3(0.06, -0.22, 0.68), 0.011, (0.03, 0.55))          # tenors
    drone(P3(0.0, -0.09, 0.30), P3(0.09, -0.27, 0.64), 0.011, (0.03, 0.55))
    hd = bn['head'].head_local
    _tube(wood, P3(-0.10, 0.07, 0.15), Vector((sx * 0.07 * k, yfront + 0.03 * k, sh.z + 0.01 * k)), 0.008 * k)                 # blowpipe, up to the collar (it reached the mouth and passed through the face when the head turned: review 2)
    ch0 = P3(-0.07, 0.085, -0.15); ch1 = Vector((sx * 0.02 * k, max(yfront + 0.05, ch0.y + 0.04), ch0.z - 0.34 * k))
    _tube(wood, ch0, ch1, 0.010 * k, 0.014 * k); _tube(ivory, ch1 - (ch1 - ch0).normalized() * 0.02 * k, ch1 + (ch1 - ch0).normalized() * 0.004 * k, 0.022 * k, 0.026 * k)
    for bm_ in (wood, ivory): bmesh.ops.recalc_face_normals(bm_, faces=bm_.faces[:])
    rigid = lambda co: [('spine_03', 1.0)]
    new_part(person, 'pipes_bag', bag, solid_material('pipes_bag', hex_rgb('#1d3a2a'), 0.95), rigid)
    new_part(person, 'pipes_wood', wood, solid_material('pipes_wood', hex_rgb('#14100e'), 0.35), rigid)
    new_part(person, 'pipes_ivory', ivory, solid_material('pipes_ivory', hex_rgb('#e9e2cf'), 0.4), rigid)

def cut_below(obj, z):
    import bmesh
    bm = bmesh.new(); bm.from_mesh(obj.data)
    lim = abs(obj.get('_thx', 0.10)) + 0.075
    kill = [v for v in bm.verts if v.co.z < z and abs(v.co.x) < lim]
    bmesh.ops.delete(bm, geom=kill, context='VERTS')
    bm.to_mesh(obj.data); bm.free()

def retexture_trews(person, tid):
    """tartan trews: give the fitted trousers a cylindrical UV projection per leg and the tartan material"""
    import bmesh
    for o, role, _ in person['parts']:
        if role == 'cloth' and 'trouser' in o.name.lower():
            bm = bmesh.new(); bm.from_mesh(o.data); uvl = bm.loops.layers.uv.verify()
            for f in bm.faces:
                sx = 1 if sum(v.co.x for v in f.verts) > 0 else -1
                cx = sx * 0.09
                th0 = math.atan2(f.verts[0].co.y, f.verts[0].co.x - cx)
                for l in f.loops:
                    th = math.atan2(l.vert.co.y, l.vert.co.x - cx)
                    while th - th0 > math.pi: th -= 2 * math.pi
                    while th - th0 < -math.pi: th += 2 * math.pi
                    l[uvl].uv = (th * 0.07 / 0.96, l.vert.co.z / 0.96)
            bm.to_mesh(o.data); bm.free()
            o.data.materials.clear(); o.data.materials.append(tartan_material(tid))
            person.setdefault('keepmat', set()).add(id(o))

def add_garments(person):
    spec = person['spec']
    th = person['rig'].data.bones['thigh_l'].head_local
    person['human']['_thx'] = th.x; person['sl'] = 1.0 if th.x > 0 else -1.0
    if spec.get('trews') is not None: retexture_trews(person, spec['trews'])
    for o, role, _ in person['parts']:   # first: the kilt is fitted round the cut top's hem (waist_slab)
        if spec.get('cut') and role == 'cloth' and spec['cut'][0] in o.name:
            o['_thx'] = person['human']['_thx']; cut_below(o, person['rig'].data.bones['pelvis'].head_local.z + spec['cut'][1])
    kd = spec.get('kilt')
    if kd:
        zt, zh = build_skirt(person, kd)
        build_belt_sporran(person, kd, zt)
        if kd.get('hose'): build_hose(person, kd, zh)
    if spec.get('sash') is not None: build_sash(person, spec['sash'])
    for t in spec.get('tattoos', ()): build_tattoo(person, **t)
    if spec.get('pipes'): build_pipes(person)
    if spec.get('vest'): build_vest(person, spec['vest'])
    if spec.get('lycra'): paint_lycra(person, *spec['lycra'])
    if spec.get('shorts'): paint_lycra(person, 'shorts', spec['shorts'][0], loose=spec['shorts'][1:])   # shorts=(colour, length as a fraction hip->knee, stand-off in m)
    if spec.get('baggy'): widen_jeans(person, spec['baggy'])
    if spec.get('tuck'): tuck_waist(person, *spec['tuck'])
    # the height the person is scaled to (fit_height) is to the top of the head or hair, not of a hat made here
    hat = spec.get('hat')
    if hat: person['crown'] = max(v.co.z for o in person_objects(person) for v in o.data.vertices)
    if hat: {'cap': build_cap, 'tophat': build_tophat, 'fedora': build_fedora, 'beret': lambda p, c, fabric=None: build_cap(p, c, beret=True, fabric=fabric)}[hat[0]](person, hat[1], fabric=hat[2] if len(hat) > 2 else None)   # hat[2]: tools/fabrics/<name>.png

# ------------------------------------------------------------------ decimation budget + join
def tri_count(o): return sum(max(1, len(p.vertices) - 2) for p in o.data.polygons)

def decimate(o, ratio, weight_group=None, uv=False, cards=False):
    # cards: hair and brows in the far model - collapsed the way the full model is (no welding pre-pass, UV seams kept), or neighbouring cards merge into gaps and spikes
    if ratio >= 0.97: return
    select_only([o])
    am = [m for m in o.modifiers if m.type == 'ARMATURE']; rig = am[0].object if am else None
    for m in am: o.modifiers.remove(m)
    if LOD and not cards:
        import bmesh
        bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.0006)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        bm.to_mesh(o.data); bm.free()
    dm = o.modifiers.new('dec', 'DECIMATE'); dm.decimate_type = 'COLLAPSE'; dm.ratio = max(0.02, ratio); dm.use_collapse_triangulate = True; dm.delimit = ({'MATERIAL'} if 'worksuit' in o.name.lower() else set()) if LOD and not uv and not cards else ({'UV', 'MATERIAL'} if 'worksuit' in o.name.lower() else {'UV'})   # (the vest: its bands are a second material, cut on straight lines - review 9 saw them castellated)   # (uv: review 7 - a long coat collapsed across its UV seams drew white wedges of the wrong part of its picture)
    if weight_group: dm.vertex_group = weight_group; dm.vertex_group_factor = float(os.environ.get('DECF', '2.0')); dm.invert_vertex_group = False
    bpy.ops.object.modifier_apply(modifier='dec')
    if LOD and o.type == 'MESH' and not o.get('_body') and 'eyes_new' not in o.name:
        o.data.update(); nrm = {v.index: v.normal.copy() for v in o.data.vertices}
        for v in o.data.vertices: v.co += nrm[v.index] * 0.015
    if rig:
        n = o.modifiers.new('Armature', 'ARMATURE'); n.object = rig

def budget_and_join(person, total):
    parts = [(person['human'], 'body')] + [(o, r) for o, r, _ in person['parts']] + [(o, 'kilt') for o in person.get('extra', [])]
    cnt = {id(o): tri_count(o) for o, _ in parts}
    fixed = {'eyes': 600 if not LOD else 140, 'brows': 192 if not LOD else 70, 'lashes': 260 if not LOD else 0}
    tgt = {}
    left = total - sum(min(fixed[r], cnt[id(o)]) for o, r in parts if r in fixed)
    share = {'body': 0.50, 'hair': 0.12, 'cloth': 0.38}
    ctot = sum(cnt[id(o)] for o, r in parts if r in ('cloth', 'shoe'))
    left -= sum(cnt[id(o)] for o, r in parts if r == 'kilt')
    for o, r in parts:
        if r in fixed: tgt[id(o)] = fixed[r]
        elif r == 'kilt': tgt[id(o)] = cnt[id(o)]
        elif r == 'body': tgt[id(o)] = left * share['body']
        elif r == 'hair': tgt[id(o)] = left * share['hair']
        else: pass   # cloth: shared out below
    # Garments share the cloth budget by surface area, not by how finely their source mesh happens to be cut: a 154k-triangle pair of sneakers used to leave a top 67 triangles
    # (man_student, 2026-11).  Shoes take a fixed allowance first (small, but all curvature); nobody gets more than it has, and what a coarse garment cannot use goes back to
    # the rest.  Area is measured in world units (garments do not all share one object scale).
    import re
    def _shoe(o): return bool(re.search(r'shoe|sneaker|boot(?!cut)|flats|heel', o.name.lower()))   # not 'jeans_bootcut'
    def _area(o):
        sx, sy, sz = o.matrix_world.to_scale()
        return sum(p.area for p in o.data.polygons) * abs(sx * sy * sz) ** (2 / 3)
    cl = [o for o, r in parts if r in ('cloth', 'shoe')]
    pool = left * share['cloth']
    for o in [o for o in cl if _shoe(o)]:
        tgt[id(o)] = min(cnt[id(o)], (420 if LOD else 640) / max(1, sum(1 for q in cl if _shoe(q)))); pool -= min(tgt[id(o)], 260 / max(1, sum(1 for q in cl if _shoe(q)))) if LOD else tgt[id(o)]   # (LOD: the shoes' extra 160 is on top of the cloth pool - taken from it, it left adult_oxford_shirt's shirt one black triangle: review 4)
    todo = [o for o in cl if not _shoe(o)]
    wgt = {id(o): max(1e-6, _area(o)) for o in todo}
    while todo:
        ws = sum(wgt[id(o)] for o in todo)
        full = [o for o in todo if pool * wgt[id(o)] / ws >= cnt[id(o)]]
        if not full:
            for o in todo: tgt[id(o)] = pool * wgt[id(o)] / ws
            break
        for o in full: tgt[id(o)] = cnt[id(o)]; pool -= cnt[id(o)]; todo.remove(o)
    if LOD and person['spec'].get('lod_cloth'):   # a garment the collapse cannot take below a few hundred faces without folding it into one big triangle
        for o in cl:
            if not _shoe(o): tgt[id(o)] = max(tgt[id(o)], min(cnt[id(o)], person['spec']['lod_cloth']))
    for o in cl:   # the hi-vis vest's straight cuts need faces to stay straight (review 9: torn edges and holes after the collapse)
        if 'worksuit' in o.name.lower() and person['spec'].get('vest'): tgt[id(o)] = max(tgt[id(o)], min(cnt[id(o)], 3200)) if LOD else cnt[id(o)]   # (the full model keeps the staff suit whole: collapsed, the painted vest's straight edges turned to saw-teeth and the sleeves to shards - review 9; ~9.3k triangles on two people)
    if LOD:   # hair and brows are cards: collapsed to the far budget they merge into big triangles (Blender 5.2: smeared brows, a bald crown), so they keep the full model's budget
        ffix = {'eyes': 600, 'brows': 192, 'lashes': 260}
        lfull = 8000 - sum(min(ffix[r], cnt[id(o)]) for o, r in parts if r in ffix) - sum(cnt[id(o)] for o, r in parts if r == 'kilt')
        for o, r in parts:
            if r == 'hair': tgt[id(o)] = lfull * share['hair']
            elif r == 'brows': tgt[id(o)] = ffix['brows']
    if not LOD:   # the head: some 900 triangles left the jaw, nose and cheekbones faceted in close-up (2026-12), so the full model's skin gets HEADX more
        # triangles and the head and upper neck a keepW weight a shade under 1 (0 = kept: see paint_lycra; anything much under 1 outweighs the collapse's own error and takes the hands' triangles too) - the collapse spends them there, not on legs under trousers
        hb = person['rig'].data.bones.get('head'); z0 = (person['rig'].matrix_world @ hb.head_local).z if hb else None
        for o, r in parts:
            if r != 'body' or z0 is None: continue
            tgt[id(o)] += float(os.environ.get('HEADX', '1500'))
            hw = float(os.environ.get('HEADW', '0.9995')); mw = o.matrix_world
            vg = o.vertex_groups.get('keepW') or o.vertex_groups.new(name='keepW'); gi = vg.index
            for v in o.data.vertices:
                old = next((g.weight for g in v.groups if g.group == gi), 1.0)
                t = min(1.0, max(0.0, ((mw @ v.co).z - (z0 - 0.06)) / 0.04))   # 0 below the neck's middle, 1 from 2 cm under the skull's base up
                vg.add([v.index], min(old, 1.0 + (hw - 1.0) * t * t * (3 - 2 * t)), 'REPLACE')
    if os.environ.get('BUDGET_LOG'): print('AREA', person['spec']['id'], [(o.name, round(_area(o), 3)) for o in cl])
    keep = []
    for o, r in parts:
        if r == 'lashes' and LOD:
            bpy.data.objects.remove(o); continue
        wg = 'keepW' if 'keepW' in o.vertex_groups else None   # paint_lycra: a hem the decimation must keep straight
        if os.environ.get('BUDGET_LOG'): print('BUDGET', person['spec']['id'] if 'spec' in person else '?', r, o.name, cnt[id(o)], '->', int(tgt[id(o)]))
        decimate(o, tgt[id(o)] / max(1, cnt[id(o)]), wg, uv=bool(LOD and r in ('cloth', 'shoe') and person['spec'].get('lod_uv')), cards=bool(LOD and r in ('hair', 'brows')))
        if wg:
            o.vertex_groups.remove(o.vertex_groups[wg])
        keep.append(o)
    if not LOD and person.get('spec', {}).get('beard'): keep.append(beard_shells(person, person['spec']['beard']))
    if not LOD:
        for o, hd, hn, nm, tint, lift in person.get('hair_fur', []):
            if any(o is q for q in keep): keep += hair_shells(person, o, hd, hn, nm, tint, lift)
    # shoes get a floor so they do not turn into blobs
    select_only(keep); bpy.context.view_layer.objects.active = person['human']
    for o in keep: o.select_set(True)
    bpy.ops.object.join()
    me = person['human']; me.name = f"person_{person['spec']['id']}_mesh"; me.data.name = me.name
    rig = person['rig']; rig.name = f"person_{person['spec']['id']}"; rig.data.name = rig.name + '_arm'
    me.parent = rig
    person['mesh'] = me
    return me

def fit_height(person, H):
    me = person['mesh']; rig = person['rig']
    zs = [v.co.z for v in me.data.vertices]; cur = person.get('crown', max(zs)) - min(zs); s = H / cur
    if abs(s - 1) < 0.002: return 1.0
    me.data.transform(Matrix.Scale(s, 4)); me.data.update()
    select_only([rig]); bpy.ops.object.mode_set(mode='EDIT')
    for eb in rig.data.edit_bones: eb.transform(Matrix.Scale(s, 4), scale=True, roll=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    return s

def shift_soles(person):
    me = person['mesh']; rig = person['rig']
    zmin = min(v.co.z for v in me.data.vertices)
    if abs(zmin) > 1e-4:
        for v in me.data.vertices: v.co.z -= zmin
        if 'crown' in person: person['crown'] -= zmin
        select_only([rig]); bpy.ops.object.mode_set(mode='EDIT')
        for eb in rig.data.edit_bones: eb.head.z -= zmin; eb.tail.z -= zmin
        bpy.ops.object.mode_set(mode='OBJECT')
    return zmin

# ------------------------------------------------------------------ clips: our shared clip definitions re-authored on the MPFB game_engine skeleton
FINGERS = ('index', 'middle', 'ring', 'pinky')
def mpfb_angles(angs):
    """angs: {our_bone: [(axis, angle)]} -> {mpfb_bone: [(axis, angle)]}"""
    out = {}
    def put(b, lst, f=1.0):
        out.setdefault(b, []).extend((ax, a * f) for ax, a in lst)
    for bn, lst in angs.items():
        if bn == 'hips': put('pelvis', lst)
        elif bn == 'spine': put('spine_01', lst, 0.55); put('spine_02', lst, 0.45)
        elif bn == 'chest': put('spine_03', lst)
        elif bn == 'neck': put('neck_01', lst)
        elif bn == 'head': put('head', lst)
        elif bn.startswith('clavicle_'): put(bn, lst)
        elif bn.startswith('upperarm_'): put(bn, lst)
        elif bn.startswith('forearm_'): put('lowerarm_' + bn[-1], lst)
        elif bn.startswith('hand_'): put(bn, lst)
        elif bn.startswith('fingers_'):
            s = bn[-1]; cur = [(ax, a) for ax, a in lst if ax == 'x']
            for f in FINGERS:
                for i, sh in ((1, 0.40), (2, 0.35), (3, 0.25)): put(f'{f}_0{i}_{s}', cur, sh * 1.1)
            for i, sh in ((1, 0.35), (2, 0.35), (3, 0.30)): put(f'thumb_0{i}_{s}', cur, sh * 0.6)
        elif bn.startswith('thigh_'): put(bn, lst)
        elif bn.startswith('shin_'): put('calf_' + bn[-1], lst)
        elif bn.startswith('foot_'): put(bn, lst)
    return out

def rot_local(ao, bname, axis, ang):
    bone = ao.data.bones[bname]; R = bone.matrix_local.to_3x3()
    ax = {'x': (1, 0, 0), 'y': (0, 1, 0), 'z': (0, 0, 1)}[axis]
    return (R.inverted() @ Quaternion(ax, ang).to_matrix() @ R).to_quaternion()

def author_clips(ao, clips):
    ad = ao.animation_data_create()
    bones = [b.name for b in ao.data.bones]
    for bn in bones: ao.pose.bones[bn].rotation_mode = 'QUATERNION'
    for name, (frames, fn) in clips.items():
        act = bpy.data.actions.new(name); ad.action = act
        for f in range(frames + 1):
            angs = mpfb_angles(fn(f / frames))
            for bn in bones:
                q = Quaternion((1, 0, 0, 0))
                for axis, a in angs.get(bn, []): q = q @ rot_local(ao, bn, axis, a)
                pb = ao.pose.bones[bn]; pb.rotation_quaternion = q; pb.keyframe_insert('rotation_quaternion', frame=1 + f)
        tr = ad.nla_tracks.new(); tr.name = name; tr.strips.new(name, 1, act); ad.action = None
        for bn in bones: ao.pose.bones[bn].rotation_quaternion = (1, 0, 0, 0)

def unify_rest_orientation(rigs):
    """edit-mode only: give every person's bones the SAME rest orientation (and roll) as person 0 while keeping each bone's own head position and length, so one set of
    rotation-only clips plays identically on everybody.  The mesh is untouched (rest pose = identity pose)."""
    ref = rigs[0]; refm = {b.name: b.matrix_local.to_3x3().copy() for b in ref.data.bones}
    for r in rigs[1:]:
        select_only([r]); bpy.ops.object.mode_set(mode='EDIT')
        for eb in r.data.edit_bones: eb.use_connect = False
        for eb in r.data.edit_bones:
            L = eb.length; head = eb.head.copy(); m = refm[eb.name].to_4x4(); m.translation = head
            eb.matrix = m; eb.length = L; eb.head = head
        bpy.ops.object.mode_set(mode='OBJECT')

def rest_orientation_spread(rigs):
    """max angle (deg) between the same bone's rest orientation in different people (clips are authored once on the first rig)"""
    base = rigs[0]; worst = 0.0; wb = ''
    for r in rigs[1:]:
        for b in base.data.bones:
            if b.name.startswith(('ball', 'Root')): continue
            q = (base.data.bones[b.name].matrix_local.to_3x3().inverted() @ r.data.bones[b.name].matrix_local.to_3x3()).to_quaternion()
            a = math.degrees(q.angle)
            if a > worst: worst, wb = a, b.name
    return worst, wb

# ------------------------------------------------------------------ seated skirts: the cloth settled on a seat (Blender cloth simulation), kept as a rest-space offset
SKIRT_FREE_SKIP = ('shoe', 'boot', 'flats', 'sock', 'hose', 'sneaker')
def seat_drape(pr):
    """For a person in a skirt, dress or kilt: pose the seated clip (sit_idle), let everything of cloth below the hips fall as cloth onto the body and onto a seat just under
    the thighs (Blender's cloth simulation, 60 frames), and store where each such vertex ended up as an offset from its rest position in rest space - the mesh attribute
    '_seat', exported (export_attributes) and added to the garment by people.js when the person sits. Skinned on the standing weights the cloth hung from the hips through and
    below the seat, a sheet between the knees and a half-disc of hem below the seat's edge (reviews 11 - 41); every skirt and dress had to stand."""
    import bmesh
    spec = pr['spec']
    if not re.search(r'kilt|skirt|highland|dress', spec.get('outfit', '')) or 'trews' in spec.get('outfit', ''): return 0
    rig, me = pr['rig'], pr['mesh']; act = bpy.data.actions.get('sit_idle')
    if not act: return 0
    sc = bpy.context.scene; ad = rig.animation_data_create(); mutes = [(t, t.mute) for t in ad.nla_tracks]
    for t, _ in mutes: t.mute = True
    ad.action = act; sc.frame_set(40)
    pbh = lambda n: rig.matrix_world @ rig.pose.bones[n].head
    hip = (pbh('thigh_l') + pbh('thigh_r')) / 2; knee = (pbh('calf_l') + pbh('calf_r')) / 2
    mw = me.matrix_world; mwi = mw.inverted()
    free_mat = {i for i, m in enumerate(me.data.materials) if m and m.name.startswith('cloth_') and not any(k in m.name.lower() for k in SKIRT_FREE_SKIP)}
    def posed_copy(name):
        dg = bpy.context.evaluated_depsgraph_get(); m2 = bpy.data.meshes.new_from_object(me.evaluated_get(dg), depsgraph=dg)
        o = bpy.data.objects.new(name, m2); sc.collection.objects.link(o); o.matrix_world = mw.copy(); return o
    P0 = [v.co.copy() for v in posed_copy('_p0').data.vertices]
    free = set()
    for poly in me.data.polygons:
        if poly.material_index in free_mat:
            for vi in poly.vertices:
                if (mw @ P0[vi]).z < hip.z - 0.02: free.add(vi)
    tmp = [o for o in bpy.data.objects if o.name.startswith('_p0')]
    if not free:
        for o in tmp: bpy.data.objects.remove(o, do_unlink=True)
        ad.action = None
        for t, m_ in mutes: t.mute = m_
        return 0
    body = posed_copy('_body'); bm = bmesh.new(); bm.from_mesh(body.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in free_mat and any(v.index in free for v in f.verts)], context='FACES'); bm.to_mesh(body.data); bm.free()
    fwd = knee - hip; fwd.z = 0; fwd.normalize(); L = (knee - hip).dot(fwd) + 0.1
    bpy.ops.mesh.primitive_cube_add(size=1); seat = bpy.context.active_object; seat.name = '_seat'
    seat.scale = (0.9 if abs(fwd.x) < 0.5 else L + 0.3, L + 0.3 if abs(fwd.x) < 0.5 else 0.9, 0.4)
    seat.location = hip + fwd * ((L + 0.3) / 2 - 0.35); seat.location.z = min(hip.z, knee.z) - 0.075 - 0.2
    for o in (body, seat):
        o.modifiers.new('col', 'COLLISION'); o.collision.thickness_outer = 0.006; o.collision.cloth_friction = 5
    cl = posed_copy('_cloth'); vg = cl.vertex_groups.new(name='pin'); vg.add([i for i in range(len(cl.data.vertices)) if i not in free], 1.0, 'REPLACE')
    mod = cl.modifiers.new('cloth', 'CLOTH'); st = mod.settings
    st.quality = 10; st.mass = 0.15; st.tension_stiffness = 15; st.compression_stiffness = 15; st.bending_stiffness = 0.5; st.vertex_group_mass = 'pin'
    mod.collision_settings.distance_min = 0.004; mod.collision_settings.use_self_collision = False; mod.point_cache.frame_start = 1; mod.point_cache.frame_end = 60
    for fr in range(1, 61): sc.frame_set(fr)
    dg = bpy.context.evaluated_depsgraph_get(); F = [v.co.copy() for v in cl.evaluated_get(dg).to_mesh().vertices]; cl.evaluated_get(dg).to_mesh_clear()
    sc.frame_set(40)
    # the skinning's own linear map at each vertex, in this pose: three rest-space nudges of 1 cm, read back through the armature
    if me.data.shape_keys: raise RuntimeError('seat_drape: mesh already has shape keys')
    me.shape_key_add(name='Basis'); J = []
    for ax in range(3):
        k = me.shape_key_add(name='d%d' % ax); 
        for v in k.data: v.co[ax] += 0.01
        k.value = 1.0
        dg = bpy.context.evaluated_depsgraph_get(); ev = me.evaluated_get(dg).to_mesh(); J.append([(ev.vertices[i].co - P0[i]) / 0.01 for i in range(len(P0))]); me.evaluated_get(dg).to_mesh_clear(); k.value = 0.0
    bpy.context.view_layer.objects.active = me; me.shape_key_clear()
    attr = me.data.attributes.get('_seat') or me.data.attributes.new('_seat', 'FLOAT_VECTOR', 'POINT'); n_ = 0
    for i in range(len(P0)):
        d = Vector((0, 0, 0))
        if i in free:
            M = Matrix(((J[0][i].x, J[1][i].x, J[2][i].x), (J[0][i].y, J[1][i].y, J[2][i].y), (J[0][i].z, J[1][i].z, J[2][i].z)))
            try: d = M.inverted() @ (mwi @ (cl.matrix_world @ F[i]) - P0[i]); n_ += 1
            except ValueError: d = Vector((0, 0, 0))
        attr.data[i].vector = (d.x, d.z, -d.y)   # glTF is y-up and the exporter does not turn custom attributes: done here
    for o in [body, seat, cl] + tmp: bpy.data.objects.remove(o, do_unlink=True)
    ad.action = None
    for t, m_ in mutes: t.mute = m_
    sc.frame_set(1)
    return n_

# ------------------------------------------------------------------ export + meta
def export_all(path):
    bpy.ops.object.select_all(action='DESELECT')
    kw = dict(filepath=path, export_format='GLB', export_yup=True, export_apply=False, export_materials='EXPORT', export_image_format='AUTO', export_vertex_color='NONE',
              export_cameras=False, export_lights=False, export_skins=True, export_animations=True, export_animation_mode='NLA_TRACKS', export_frame_range=False,
              export_optimize_animation_size=True, export_force_sampling=True, export_attributes=True)
    try: bpy.ops.export_scene.gltf(**kw)
    except TypeError as e:
        print('TypeError', e)
        for k_ in ('export_optimize_animation_size', 'export_force_sampling', 'export_frame_range'): kw.pop(k_, None)
        bpy.ops.export_scene.gltf(**kw)
    print('EXPORTED', path, round(os.path.getsize(path) / 1e6, 2), 'MB')

def person_meta(person, eye_z):
    spec = person['spec']; me = person['mesh']; rig = person['rig']
    zs = [v.co.z for v in me.data.vertices]; H = max(zs) - min(zs)
    bn = rig.data.bones
    hip = bn['thigh_l'].head_local.z
    shw = abs(bn['upperarm_l'].head_local.x)
    drop = hip - SEAT_HIP
    extra = {'rare': spec['rare']} if spec.get('rare') else {}   # rare: the crowd picker takes this person only that fraction of the times they come up
    return dict(**extra, id=spec['id'], kind=spec['kind'], outfit=spec['outfit'], source='mpfb2', heightM=round(H, 3), shoulderWidthM=round(2 * shw + 0.09, 3), eyeHeightM=round(eye_z, 3),
                seatRootDropM=round(drop, 3), seatedEyeHeightM=round(eye_z - drop, 3), seatedHeadTopM=round(H - drop, 3), hipHeightM=round(hip, 3), legLengthM=round(hip, 3),
                walkSpeedMps=round(4 * hip * math.sin(0.40) / 1.0, 2), walkFastSpeedMps=round(4 * hip * math.sin(0.52) / (19 / 24), 2), tris=tri_count(me))

def main():
    import assets_people as AP
    mpfb_setup()
    specs = [p for p in PEOPLE if not ARGS or p['id'] in ARGS]
    people = []; metas = {}
    total = 2600 if LOD else 8000   # full detail 9500 -> 8000 (2026-11-07, design note: ~22 MB at 72 people)
    maxpx = 256 if LOD else 512
    for spec in specs:
        pr = build_person(spec)
        assign_materials(pr, maxpx=maxpx)
        orient_and_apose(pr)
        add_garments(pr)
        eyes = [o for o, r, _ in pr['parts'] if r == 'eyes'][0]
        eye_z = sum(v.co.z for v in eyes.data.vertices) / len(eyes.data.vertices)
        budget_and_join(pr, total if LOD else spec.get('tris', total))   # tris=: a person whose garments break up at the default budget keeps more
        zmin = shift_soles(pr)
        sc = fit_height(pr, spec['H'])
        pr['eye_z'] = (eye_z - zmin) * sc
        people.append(pr)
        metas[spec['id']] = person_meta(pr, pr['eye_z'])
        print(spec['id'], metas[spec['id']]['heightM'], 'tris', metas[spec['id']]['tris'])
    clips = AP.clip_defs()
    names = list(clips.keys())
    unify_rest_orientation([p['rig'] for p in people])
    author_clips(people[0]['rig'], clips)
    for p in people:
        nd = seat_drape(p)
        if nd: print('seat drape', p['spec']['id'], nd, 'vertices')
    worst, wb = rest_orientation_spread([p['rig'] for p in people])
    print('rest orientation spread (deg)', round(worst, 2), wb)
    path = os.path.join(OUTDIR, 'people_lod.glb' if LOD else 'people.glb')
    os.makedirs(OUTDIR, exist_ok=True)
    export_all(path)
    AP.quantize_glb(path, strip_trs=True)
    if not LOD:
        for m in metas.values(): m['clips'] = names
        out = dict(note='Source: MPFB2 (MakeHuman) bodies, CC0 targets/assets plus CC-BY clothes (see models/CREDITS.md). Heights are total standing heights (soles = 0), all <= 1.80 m. Headroom: train centre-line headroom 1.88 m, 1.68 m above the bench fronts. Seated: root.y = seatFloorY - seatRootDropM (clips sit_* are rotation-only).',
                   source='mpfb2', rig='game_engine', seatTopM=SEAT_TOP, seatHipM=SEAT_HIP, loopClips=[c for c in names if c not in AP.ONE_SHOT], oneShotClips=sorted(AP.ONE_SHOT), fps=24,
                   clipFrames={n: clips[n][0] for n in names}, restOrientationSpreadDeg=round(worst, 2),
                   lod=dict(file='people_lod.glb', trisPerPerson=2600, textures='512 px', note='same node names, rig and clips; use beyond ~12 m'),
                   people=list(metas.values()))
        json.dump(out, open(os.path.join(OUTDIR, 'people_meta.json'), 'w'), indent=1)
    if '--blend' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SCRATCH, 'out', 'people_all.blend'))

if __name__ == '__main__':
    main()
