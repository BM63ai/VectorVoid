#include <SDL2/SDL.h>
#include <SDL2/SDL_image.h>
#include <SDL2/SDL_mixer.h>
#include <math.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define W 640
#define H 480
#define TAU 6.28318530718f
#define MAX_SHAPES 96
#define MAX_BULLETS 64
#define MAX_KITES 48
#define MAX_SAUCERS 8
#define MAX_PARTICLES 256
#define MAX_STARS 96
#define SAVE_FILE "data/highscores.dat"

typedef struct { float x, y, vx, vy, r, a, spin; int size, type, hits, score; bool solid, bonus, pink, homing; SDL_Color color; } Shape;
typedef struct { float x, y, vx, vy, life, r; } Bullet;
typedef struct { float x, y, vx, vy, r; int hits; bool red; } Kite;
typedef struct { float x, y, vx, vy, r, fire; bool small; } Saucer;
typedef struct { float x, y, vx, vy, life; SDL_Color color; } Particle;
typedef struct { float x, y, phase, twinkle, bright; } Star;
typedef struct { float x, y, vx, vy, a, inv, shield; int shields; } Ship;
typedef struct { char name[4]; int score; } HighScore;
typedef enum { MENU, PLAYING, BONUS_INTRO, BONUS, BONUS_END, BLACKOUT, KITE_LEVEL, KITE_END, GAME_OVER } Mode;
typedef enum { EASY, MED, HARD } Difficulty;

static SDL_Window *win;
static SDL_Renderer *ren;
static SDL_AudioDeviceID audio_dev;
static SDL_GameController *controller;
static SDL_Joystick *joy;
static SDL_Texture *logo_tex;
static Mix_Chunk *snd_fire, *snd_boom, *snd_ship, *snd_ufo, *snd_hyper, *snd_extra, *snd_hit, *snd_thrust;
static Mode mode = MENU;
static Difficulty difficulty = EASY;
static Ship ship;
static Shape shapes[MAX_SHAPES];
static Bullet bullets[MAX_BULLETS], enemy_bullets[MAX_BULLETS];
static Kite kites[MAX_KITES];
static Saucer saucers[MAX_SAUCERS];
static Particle particles[MAX_PARTICLES];
static Star stars[MAX_STARS];
static HighScore highs[3] = {{"GIZ", 36730}, {"GIZ", 35110}, {"GIX", 31380}};
static int shape_count, bullet_count, enemy_bullet_count, kite_count, saucer_count, particle_count;
static int score, lives, display_level, actual_level, bonus_score, kite_bonus, entry_pos;
static int extra_every, extra_cap;
static char entry_name[4] = "";
static float kite_timer, saucer_timer, special_timer;
static bool red_kite_spawned, pink_spawned, paused;

static SDL_Color C_CYAN={175,255,255,255}, C_YELLOW={255,215,88,255}, C_RED={255,56,78,255};
static SDL_Color C_GREEN={96,255,148,255}, C_BLUE={56,158,255,255}, C_PURPLE={184,107,255,255};
static SDL_Color C_ORANGE={255,148,50,255}, C_WHITE={255,255,255,255}, C_PINK={255,64,210,255};

static float frandf(float a, float b){ return a + (float)rand() / (float)RAND_MAX * (b - a); }
static int irand(int a, int b){ return a + rand() % (b - a + 1); }
static float clampf(float v, float a, float b){ return v < a ? a : (v > b ? b : v); }
static float distf(float ax,float ay,float bx,float by){ float dx=ax-bx, dy=ay-by; return sqrtf(dx*dx+dy*dy); }
static void wrapf(float *x, float *y){ if(*x<0)*x+=W; if(*x>W)*x-=W; if(*y<0)*y+=H; if(*y>H)*y-=H; }

static void setc(SDL_Color c, int a){ SDL_SetRenderDrawColor(ren, c.r, c.g, c.b, a); }
static void linef(float x1,float y1,float x2,float y2){ SDL_RenderDrawLineF(ren,x1,y1,x2,y2); }
static void glow_line(float x1,float y1,float x2,float y2,SDL_Color c){
  int alpha = c.a ? c.a : 255;
  setc(c, alpha * 32 / 255);
  SDL_RenderDrawLineF(ren,x1-2,y1,x2-2,y2);
  SDL_RenderDrawLineF(ren,x1+2,y1,x2+2,y2);
  SDL_RenderDrawLineF(ren,x1,y1-2,x2,y2-2);
  SDL_RenderDrawLineF(ren,x1,y1+2,x2,y2+2);
  setc(c, alpha);
  SDL_RenderDrawLineF(ren,x1,y1,x2,y2);
}

static void audio_tone(float freq, float seconds, float vol){
  if(!audio_dev) return;
  int samples = (int)(48000 * seconds);
  float *buf = calloc((size_t)samples, sizeof(float));
  if(!buf) return;
  for(int i=0;i<samples;i++){
    float t = (float)i / 48000.0f;
    float env = 1.0f - (float)i / (float)samples;
    buf[i] = sinf(TAU * freq * t) * vol * env;
  }
  SDL_QueueAudio(audio_dev, buf, (Uint32)(samples * sizeof(float)));
  free(buf);
}

static void audio_noise(float seconds, float vol){
  if(!audio_dev) return;
  int samples = (int)(48000 * seconds);
  float *buf = calloc((size_t)samples, sizeof(float));
  if(!buf) return;
  for(int i=0;i<samples;i++){
    float env = 1.0f - (float)i / (float)samples;
    buf[i] = frandf(-1,1) * vol * env;
  }
  SDL_QueueAudio(audio_dev, buf, (Uint32)(samples * sizeof(float)));
  free(buf);
}

static void chunk(Mix_Chunk *c, int vol){ if(c){ Mix_VolumeChunk(c, vol); Mix_PlayChannel(-1, c, 0); } }
static void play_fire(void){ if(snd_fire) chunk(snd_fire, 68); else audio_tone(680,0.055f,0.18f); }
static void play_boom(void){ if(snd_boom) chunk(snd_boom, 86); else audio_noise(0.18f,0.26f); }
static void play_ship(void){ if(snd_ship) chunk(snd_ship, 96); else audio_noise(0.24f,0.28f); }
static void play_ufo(void){ if(snd_ufo) chunk(snd_ufo, 84); else audio_noise(0.16f,0.22f); }
static void play_hyper(void){ if(snd_hyper) chunk(snd_hyper, 78); else audio_tone(160,0.16f,0.2f); }
static void play_extra(void){ if(snd_extra) chunk(snd_extra, 88); else audio_tone(920,0.16f,0.18f); }
static void play_hit(void){ if(snd_hit) chunk(snd_hit, 68); else audio_noise(0.06f,0.16f); }
static void play_thrust(void){ if(snd_thrust) chunk(snd_thrust, 20); else audio_tone(90,0.025f,0.035f); }

static void load_assets(void){
  logo_tex = IMG_LoadTexture(ren, "assets/images/vector-void-logo-new.png");
  snd_fire = Mix_LoadWAV("assets/sounds/laserRetro_000.ogg");
  snd_boom = Mix_LoadWAV("assets/sounds/explosionCrunch_000.ogg");
  snd_ship = Mix_LoadWAV("assets/sounds/explosionCrunch_003.ogg");
  snd_ufo = Mix_LoadWAV("assets/sounds/lowFrequency_explosion_000.ogg");
  snd_hyper = Mix_LoadWAV("assets/sounds/forceField_000.ogg");
  snd_extra = Mix_LoadWAV("assets/sounds/computerNoise_001.ogg");
  snd_hit = Mix_LoadWAV("assets/sounds/impactMetal_000.ogg");
  snd_thrust = Mix_LoadWAV("assets/sounds/thrusterFire_000.ogg");
}

static void free_assets(void){
  if(logo_tex) SDL_DestroyTexture(logo_tex);
  Mix_FreeChunk(snd_fire); Mix_FreeChunk(snd_boom); Mix_FreeChunk(snd_ship); Mix_FreeChunk(snd_ufo);
  Mix_FreeChunk(snd_hyper); Mix_FreeChunk(snd_extra); Mix_FreeChunk(snd_hit); Mix_FreeChunk(snd_thrust);
}

static bool button_down(SDL_GameControllerButton btn, int fallback_a, int fallback_b){
  if(controller && SDL_GameControllerGetButton(controller, btn)) return true;
  if(joy){
    if(fallback_a >= 0 && SDL_JoystickGetButton(joy, fallback_a)) return true;
    if(fallback_b >= 0 && SDL_JoystickGetButton(joy, fallback_b)) return true;
  }
  return false;
}

static bool pad_left(void){
  if(controller && SDL_GameControllerGetButton(controller, SDL_CONTROLLER_BUTTON_DPAD_LEFT)) return true;
  if(controller && SDL_GameControllerGetAxis(controller, SDL_CONTROLLER_AXIS_LEFTX) < -9000) return true;
  if(joy){
    if(SDL_JoystickGetAxis(joy, 0) < -9000) return true;
    if(SDL_JoystickNumHats(joy) > 0 && (SDL_JoystickGetHat(joy, 0) & SDL_HAT_LEFT)) return true;
    if(SDL_JoystickGetButton(joy, 13)) return true;
  }
  return false;
}

static bool pad_right(void){
  if(controller && SDL_GameControllerGetButton(controller, SDL_CONTROLLER_BUTTON_DPAD_RIGHT)) return true;
  if(controller && SDL_GameControllerGetAxis(controller, SDL_CONTROLLER_AXIS_LEFTX) > 9000) return true;
  if(joy){
    if(SDL_JoystickGetAxis(joy, 0) > 9000) return true;
    if(SDL_JoystickNumHats(joy) > 0 && (SDL_JoystickGetHat(joy, 0) & SDL_HAT_RIGHT)) return true;
    if(SDL_JoystickGetButton(joy, 14)) return true;
  }
  return false;
}

static bool is_fire_button(int raw){ return raw == 1; }
static bool is_thrust_button(int raw){ return raw == 0 || raw == 3; }
static bool is_shield_button(int raw){ return raw == 2 || raw == 4; }
static bool is_hyper_button(int raw){ return raw == 6; }
static bool is_select_button(int raw){ return raw == 8 || raw == 10 || raw == 11; }
static bool is_start_button(int raw){ return raw == 7 || raw == 9 || raw == 12; }

static const unsigned char font5x7[37][7] = {
  {0x0E,0x11,0x13,0x15,0x19,0x11,0x0E},{0x04,0x0C,0x04,0x04,0x04,0x04,0x0E},{0x0E,0x11,0x01,0x02,0x04,0x08,0x1F},{0x1F,0x02,0x04,0x02,0x01,0x11,0x0E},
  {0x02,0x06,0x0A,0x12,0x1F,0x02,0x02},{0x1F,0x10,0x1E,0x01,0x01,0x11,0x0E},{0x06,0x08,0x10,0x1E,0x11,0x11,0x0E},{0x1F,0x01,0x02,0x04,0x08,0x08,0x08},
  {0x0E,0x11,0x11,0x0E,0x11,0x11,0x0E},{0x0E,0x11,0x11,0x0F,0x01,0x02,0x0C},
  {0x0E,0x11,0x11,0x1F,0x11,0x11,0x11},{0x1E,0x11,0x11,0x1E,0x11,0x11,0x1E},{0x0E,0x11,0x10,0x10,0x10,0x11,0x0E},{0x1E,0x11,0x11,0x11,0x11,0x11,0x1E},
  {0x1F,0x10,0x10,0x1E,0x10,0x10,0x1F},{0x1F,0x10,0x10,0x1E,0x10,0x10,0x10},{0x0E,0x11,0x10,0x17,0x11,0x11,0x0F},{0x11,0x11,0x11,0x1F,0x11,0x11,0x11},
  {0x0E,0x04,0x04,0x04,0x04,0x04,0x0E},{0x01,0x01,0x01,0x01,0x11,0x11,0x0E},{0x11,0x12,0x14,0x18,0x14,0x12,0x11},{0x10,0x10,0x10,0x10,0x10,0x10,0x1F},
  {0x11,0x1B,0x15,0x15,0x11,0x11,0x11},{0x11,0x19,0x15,0x13,0x11,0x11,0x11},{0x0E,0x11,0x11,0x11,0x11,0x11,0x0E},{0x1E,0x11,0x11,0x1E,0x10,0x10,0x10},
  {0x0E,0x11,0x11,0x11,0x15,0x12,0x0D},{0x1E,0x11,0x11,0x1E,0x14,0x12,0x11},{0x0F,0x10,0x10,0x0E,0x01,0x01,0x1E},{0x1F,0x04,0x04,0x04,0x04,0x04,0x04},
  {0x11,0x11,0x11,0x11,0x11,0x11,0x0E},{0x11,0x11,0x11,0x11,0x11,0x0A,0x04},{0x11,0x11,0x11,0x15,0x15,0x15,0x0A},{0x11,0x11,0x0A,0x04,0x0A,0x11,0x11},
  {0x11,0x11,0x0A,0x04,0x04,0x04,0x04},{0x1F,0x01,0x02,0x04,0x08,0x10,0x1F},{0x00,0x04,0x04,0x00,0x04,0x04,0x00}
};

static int glyph_index(char c){
  if(c>='0'&&c<='9') return c-'0';
  if(c>='A'&&c<='Z') return 10+c-'A';
  if(c==':') return 36;
  return -1;
}

static void text(const char *s, int x, int y, int scale, SDL_Color col){
  setc(col, 255);
  for(int i=0;s[i];i++){
    int gi = glyph_index(s[i]);
    if(gi >= 0){
      for(int yy=0; yy<7; yy++) for(int xx=0; xx<5; xx++) if(font5x7[gi][yy] & (1 << (4-xx))){
        SDL_Rect r = {x + i*6*scale + xx*scale, y + yy*scale, scale, scale};
        SDL_RenderFillRect(ren, &r);
      }
    }
  }
}

static void text_center(const char *s, int y, int scale, SDL_Color col){
  int len = (int)strlen(s);
  text(s, (W - len * 6 * scale) / 2, y, scale, col);
}

static void load_scores(void){
  FILE *f = fopen(SAVE_FILE, "r");
  if(!f) return;
  for(int i=0;i<3;i++) fscanf(f, "%3s %d", highs[i].name, &highs[i].score);
  fclose(f);
}

static void save_scores(void){
  FILE *f = fopen(SAVE_FILE, "w");
  if(!f) return;
  for(int i=0;i<3;i++) fprintf(f, "%s %d\n", highs[i].name, highs[i].score);
  fclose(f);
}

static void build_stars(void){
  for(int i=0;i<MAX_STARS;i++){
    stars[i]=(Star){frandf(0,W),frandf(0,H),frandf(0,TAU),frandf(1.4f,5.6f),frandf(0.35f,1.0f)};
  }
}

static Ship fresh_ship(bool center){
  Ship s = {center ? W/2.0f : ship.x, center ? H/2.0f : ship.y, 0,0,-1.5708f,1.5f,0,3};
  if(s.x<=0||s.x>=W||s.y<=0||s.y>=H){s.x=W/2.0f;s.y=H/2.0f;}
  return s;
}

static int shape_score(int size){ return size==3 ? 25 : (size==2 ? 50 : 100); }

static SDL_Color shape_color(int type, bool mutation){
  if(mutation){
    SDL_Color m[]={C_BLUE,C_GREEN,C_RED,C_YELLOW,C_PURPLE,C_ORANGE,C_PINK,C_WHITE};
    return m[irand(0,7)];
  }
  SDL_Color c[]={C_BLUE,C_GREEN,C_RED,C_YELLOW,C_PURPLE,C_ORANGE,{230,115,255,255}};
  return c[type % 7];
}

static int shape_sides(int type){
  int sides[]={4,3,5,6,7,8,4};
  return sides[type % 7];
}

static void add_particle(float x,float y,SDL_Color c,int n){
  for(int i=0;i<n && particle_count<MAX_PARTICLES;i++){
    float a=frandf(0,TAU), sp=frandf(30,160);
    particles[particle_count++]=(Particle){x,y,cosf(a)*sp,sinf(a)*sp,frandf(0.25f,0.75f),c};
  }
}

static void add_score(int pts){
  int before = score / extra_every;
  score += pts;
  if(score / extra_every > before && score <= extra_cap){ lives++; play_extra(); }
}

static void add_shape(int type, int size, float x, float y, bool mutation){
  if(shape_count>=MAX_SHAPES) return;
  float a=frandf(0,TAU), sp=(4-size)*28 + actual_level*3 + frandf(8,26);
  Shape s={x,y,cosf(a)*sp,sinf(a)*sp,size==3?frandf(28,38):(size==2?frandf(18,25):frandf(10,14)),frandf(0,TAU),frandf(-1.6f,1.6f),size,type,1,shape_score(size),false,false,false,false,shape_color(type,mutation)};
  shapes[shape_count++]=s;
}

static void add_solid(bool bonus){
  if(shape_count>=MAX_SHAPES) return;
  float a=frandf(0,TAU);
  shapes[shape_count++]=(Shape){frandf(45,W-45),frandf(70,H-45),cosf(a)*frandf(35,70),sinf(a)*frandf(35,70),11,frandf(0,TAU),frandf(-2,2),1,0,bonus?3:8,bonus?750:500,true,bonus,false,false,bonus?C_YELLOW:C_WHITE};
}

static int max_shapes(void){ return actual_level<=1 ? 4 : (actual_level+3>9 ? 9 : actual_level+3); }
static int available_types(void){ return actual_level<7 ? actual_level : 7; }
static int special_for(int lvl){ int slot=lvl%15; if(slot==5)return 1; if(slot==10)return 2; if(slot==0)return 3; return 0; }

static void spawn_shapes(int count){
  int types=available_types();
  for(int i=0;i<count;i++) add_shape(i<types?i:irand(0,types-1),3,frandf(45,W-45),frandf(75,H-45),false);
  if(actual_level>3 && special_for(display_level)==0){
    int solids = 1 + (actual_level-4)/5; if(solids>5) solids=5;
    for(int i=0;i<solids;i++) add_solid(false);
  }
}

static int kite_spawn_count(void){
  if(mode==KITE_LEVEL) return difficulty==EASY?4:(difficulty==MED?6:8);
  if(difficulty==EASY) return score>=20000?6:(score>=10000?4:2);
  if(difficulty==MED) return score>=25000?8:(score>=10000?6:4);
  return score>=10000?8:6;
}

static void spawn_kites(void){
  static float pts[8][2]={{26,26},{W-26,26},{26,H-26},{W-26,H-26},{W/2,26},{W/2,H-26},{26,H/2},{W-26,H/2}};
  if(mode!=KITE_LEVEL) kite_count=0;
  int n=kite_spawn_count();
  for(int i=0;i<n && kite_count<MAX_KITES;i++){
    float x=pts[i][0], y=pts[i][1], a=atan2f(ship.y-y, ship.x-x);
    float boost = difficulty==EASY?0.96f:(difficulty==MED?1.08f:1.2f);
    float sp=(mode==KITE_LEVEL?96:70)*boost;
    kites[kite_count++]=(Kite){x,y,cosf(a)*sp,sinf(a)*sp,12,1,false};
  }
  kite_timer = mode==KITE_LEVEL ? (difficulty==HARD?6.0f:3.0f) : 15.0f;
}

static void spawn_red_kite(void){
  static float pts[8][2]={{26,26},{W-26,26},{26,H-26},{W-26,H-26},{W/2,26},{W/2,H-26},{26,H/2},{W-26,H/2}};
  int i=irand(0,7); float x=pts[i][0], y=pts[i][1], a=atan2f(ship.y-y, ship.x-x);
  if(kite_count<MAX_KITES) kites[kite_count++]=(Kite){x,y,cosf(a)*115,sinf(a)*115,14,3,true};
}

static void spawn_saucer(void){
  if(saucer_count>=MAX_SAUCERS) return;
  bool small = difficulty!=EASY && irand(0,99)<35;
  bool left = irand(0,1)==0;
  saucers[saucer_count++]=(Saucer){left?-30:W+30,frandf(85,H-70),left?frandf(45,65):-frandf(45,65),frandf(-28,28),small?12:20,frandf(1.0f,2.0f),small};
  saucer_timer=frandf(12,20);
}

static void begin_level(void);

static void next_level(void){
  display_level++; actual_level++;
  bullet_count=enemy_bullet_count=kite_count=saucer_count=shape_count=0;
  ship.shields=3; ship.inv=1.2f;
  begin_level();
}

static void begin_level(void){
  int sp=special_for(display_level);
  red_kite_spawned=false; pink_spawned=false; special_timer=0; bonus_score=0; kite_bonus=0;
  if(sp==1){ mode=BONUS_INTRO; special_timer=5; }
  else if(sp==2){ mode=BLACKOUT; special_timer=30; spawn_shapes(6); }
  else if(sp==3){ mode=KITE_LEVEL; special_timer=30; spawn_kites(); }
  else { mode=PLAYING; spawn_shapes(max_shapes()); kite_timer=difficulty==EASY?frandf(4,8):20; saucer_timer=8; }
}

static void start_game(int test){
  score=0; display_level=test?test:1;
  actual_level=test?test:(difficulty==EASY?1:(difficulty==MED?3:5));
  lives=3; extra_every=difficulty==EASY?10000:(difficulty==MED?15000:20000);
  extra_cap=difficulty==EASY?999999:(difficulty==MED?500000:300000);
  shape_count=bullet_count=enemy_bullet_count=kite_count=saucer_count=particle_count=0;
  ship=fresh_ship(true);
  begin_level();
}

static void fire(void){
  if(bullet_count>=MAX_BULLETS) return;
  bullets[bullet_count++]=(Bullet){ship.x+cosf(ship.a)*14,ship.y+sinf(ship.a)*14,ship.vx+cosf(ship.a)*335,ship.vy+sinf(ship.a)*335,0.85f,3};
  play_fire();
}

static void hyperspace(void){ ship.x=frandf(55,W-55); ship.y=frandf(75,H-55); ship.vx=ship.vy=0; ship.inv=0.8f; play_hyper(); }
static void shield(void){ if(ship.shields>0 && ship.shield<=0){ ship.shields--; ship.shield=2.0f; play_hyper(); } }

static void game_over(void){
  mode=GAME_OVER; entry_pos=-1; entry_name[0]=0;
  if(score>highs[2].score) entry_pos=0;
}

static void kill_ship(void){
  if(ship.inv>0 || ship.shield>0) return;
  add_particle(ship.x,ship.y,C_WHITE,30); play_ship();
  lives--; kite_count=0;
  if(lives<0){ game_over(); return; }
  bool center = mode==KITE_LEVEL;
  ship=fresh_ship(center);
  if(mode==KITE_LEVEL) spawn_kites();
}

static void break_shape(int idx, bool award){
  Shape s=shapes[idx];
  shapes[idx]=shapes[--shape_count];
  if(award){ add_score(s.score); if(mode==BONUS) bonus_score += s.score; }
  add_particle(s.x,s.y,s.color,14); play_boom();
  if(!s.solid && s.size>1){
    int pieces=s.size==3?2:3, types=available_types();
    for(int i=0;i<pieces;i++) add_shape(actual_level%3==0?irand(0,types-1):s.type, s.size-1, s.x+frandf(-4,4), s.y+frandf(-4,4), actual_level%3==0);
  }
}

static void update_game(float dt){
  const Uint8 *ks=SDL_GetKeyboardState(NULL);
  float turn=(ks[SDL_SCANCODE_RIGHT]?1:0)-(ks[SDL_SCANCODE_LEFT]?1:0);
  if(pad_left()) turn -= 1.0f;
  if(pad_right()) turn += 1.0f;
  if(controller){
    float ax=SDL_GameControllerGetAxis(controller, SDL_CONTROLLER_AXIS_LEFTX)/32767.0f;
    if(fabsf(ax)>0.25f) turn+=ax;
  } else if(joy) {
    float ax=SDL_JoystickGetAxis(joy,0)/32767.0f;
    if(fabsf(ax)>0.25f) turn+=ax;
  }
  ship.a += turn*4.1f*dt;
  bool thrust=ks[SDL_SCANCODE_W] || button_down(SDL_CONTROLLER_BUTTON_A, 0, 3);
  if(thrust){ ship.vx+=cosf(ship.a)*210*dt; ship.vy+=sinf(ship.a)*210*dt; play_thrust(); }
  float sp=sqrtf(ship.vx*ship.vx+ship.vy*ship.vy); if(sp>235){ship.vx=ship.vx/sp*235; ship.vy=ship.vy/sp*235;}
  ship.x+=ship.vx*dt; ship.y+=ship.vy*dt; ship.vx*=0.995f; ship.vy*=0.995f; ship.inv=fmaxf(0,ship.inv-dt); ship.shield=fmaxf(0,ship.shield-dt); wrapf(&ship.x,&ship.y);

  for(int i=bullet_count-1;i>=0;i--){ Bullet *b=&bullets[i]; b->x+=b->vx*dt; b->y+=b->vy*dt; b->life-=dt; wrapf(&b->x,&b->y); if(b->life<=0) bullets[i]=bullets[--bullet_count]; }
  for(int i=enemy_bullet_count-1;i>=0;i--){ Bullet *b=&enemy_bullets[i]; b->x+=b->vx*dt; b->y+=b->vy*dt; b->life-=dt; wrapf(&b->x,&b->y); if(b->life<=0) enemy_bullets[i]=enemy_bullets[--enemy_bullet_count]; else if(distf(b->x,b->y,ship.x,ship.y)<b->r+10){ enemy_bullets[i]=enemy_bullets[--enemy_bullet_count]; kill_ship(); } }

  if(mode==BONUS_INTRO){ special_timer-=dt; if(special_timer<=0){ mode=BONUS; special_timer=30; shape_count=0; for(int i=0;i<20;i++){ add_solid(true); shapes[shape_count-1].score=450; shapes[shape_count-1].hits=1; shapes[shape_count-1].homing=i<5; shapes[shape_count-1].color=shape_color(irand(0,5),false);} for(int i=0;i<3;i++) add_solid(true); } return; }
  if(mode==BONUS||mode==BLACKOUT||mode==KITE_LEVEL){ special_timer-=dt; if(mode==BONUS && special_timer<=5 && !pink_spawned){ pink_spawned=true; for(int i=0;i<2;i++){ add_solid(true); shapes[shape_count-1].score=1000; shapes[shape_count-1].hits=1; shapes[shape_count-1].color=C_PINK; } } if(mode==KITE_LEVEL && special_timer<=15 && !red_kite_spawned){red_kite_spawned=true; spawn_red_kite();} if(special_timer<=0){ if(mode==BONUS){ bonus_score += (int)ceilf(special_timer)*100; mode=BONUS_END; special_timer=5; } else if(mode==KITE_LEVEL){ kite_bonus+=3000; add_score(3000); kite_count=0; mode=KITE_END; special_timer=5; } else { mode=PLAYING; spawn_shapes(3); } } }
  if(mode==BONUS_END||mode==KITE_END){ special_timer-=dt; if(special_timer<=0) next_level(); return; }

  for(int i=shape_count-1;i>=0;i--){ Shape *s=&shapes[i]; if(s->homing){ float a=atan2f(ship.y-s->y,ship.x-s->x); s->vx=s->vx*.94f+cosf(a)*95*.06f; s->vy=s->vy*.94f+sinf(a)*95*.06f; } s->x+=s->vx*dt; s->y+=s->vy*dt; s->a+=s->spin*dt; wrapf(&s->x,&s->y); if(distf(s->x,s->y,ship.x,ship.y)<s->r+10){ break_shape(i,false); if(ship.shield<=0) kill_ship(); } }

  if(mode==KITE_LEVEL || (shape_count>0 && mode==PLAYING)){ kite_timer-=dt; if(kite_timer<=0 && (mode==KITE_LEVEL || kite_count==0)) spawn_kites(); }
  for(int i=kite_count-1;i>=0;i--){ Kite *k=&kites[i]; float a=atan2f(ship.y-k->y,ship.x-k->x), base=(mode==KITE_LEVEL?96:70)*(difficulty==EASY?.96f:(difficulty==MED?1.08f:1.2f)); if(k->red) base=116; k->vx=k->vx*.9f+cosf(a)*base*.1f; k->vy=k->vy*.9f+sinf(a)*base*.1f; k->x+=k->vx*dt; k->y+=k->vy*dt; wrapf(&k->x,&k->y); if(distf(k->x,k->y,ship.x,ship.y)<k->r+10){ kites[i]=kites[--kite_count]; if(ship.shield<=0) kill_ship(); } }

  if(mode==PLAYING||mode==BLACKOUT){ saucer_timer-=dt; if(saucer_timer<=0) spawn_saucer(); }
  for(int i=saucer_count-1;i>=0;i--){ Saucer *u=&saucers[i]; u->x+=u->vx*dt; u->y+=u->vy*dt; u->fire-=dt; if(u->fire<=0 && enemy_bullet_count<MAX_BULLETS){ float a=u->small?atan2f(ship.y-u->y,ship.x-u->x)+frandf(-.25f,.25f):frandf(0,TAU); enemy_bullets[enemy_bullet_count++]=(Bullet){u->x,u->y,cosf(a)*230,sinf(a)*230,1.4f,3}; u->fire=u->small?frandf(1,1.7f):frandf(1.5f,2.3f); } if(u->x<-60||u->x>W+60) saucers[i]=saucers[--saucer_count]; else if(distf(u->x,u->y,ship.x,ship.y)<u->r+10){ add_particle(u->x,u->y,C_RED,18); saucers[i]=saucers[--saucer_count]; if(ship.shield<=0) kill_ship(); } }

  for(int bi=bullet_count-1;bi>=0;bi--){ bool used=false; Bullet b=bullets[bi]; for(int i=shape_count-1;i>=0&&!used;i--){ Shape *s=&shapes[i]; if(distf(b.x,b.y,s->x,s->y)<b.r+s->r){ if(s->solid && --s->hits>0){ s->color=shape_color(irand(0,6),true); play_hit(); } else break_shape(i,true); bullets[bi]=bullets[--bullet_count]; used=true; } } for(int i=kite_count-1;i>=0&&!used;i--){ Kite *k=&kites[i]; if(distf(b.x,b.y,k->x,k->y)<b.r+k->r){ if(--k->hits<=0){ int pts=k->red?1500:350; add_score(pts); if(mode==KITE_LEVEL) kite_bonus+=pts; add_particle(k->x,k->y,k->red?C_RED:C_WHITE,14); kites[i]=kites[--kite_count]; play_boom(); } else play_hit(); bullets[bi]=bullets[--bullet_count]; used=true; } } for(int i=saucer_count-1;i>=0&&!used;i--){ Saucer *u=&saucers[i]; if(distf(b.x,b.y,u->x,u->y)<b.r+u->r){ add_score(u->small?750:250); add_particle(u->x,u->y,C_RED,18); saucers[i]=saucers[--saucer_count]; bullets[bi]=bullets[--bullet_count]; used=true; play_ufo(); } } }

  for(int i=particle_count-1;i>=0;i--){ particles[i].x+=particles[i].vx*dt; particles[i].y+=particles[i].vy*dt; particles[i].life-=dt; if(particles[i].life<=0) particles[i]=particles[--particle_count]; }
  if(mode==PLAYING && shape_count==0 && kite_count==0 && saucer_count==0) next_level();
}

static void draw_poly(float x,float y,float r,float a,int sides,SDL_Color c){
  setc(c,240); float px=0,py=0,fx=0,fy=0;
  for(int i=0;i<sides;i++){ float an=a-1.5708f+(float)i/sides*TAU, nx=x+cosf(an)*r, ny=y+sinf(an)*r; if(i)glow_line(px,py,nx,ny,c); else {fx=nx;fy=ny;} px=nx;py=ny; } glow_line(px,py,fx,fy,c);
}

static void draw_star_shape(float x,float y,float r,float a,SDL_Color c){
  setc(c,240); float px=0,py=0,fx=0,fy=0;
  for(int i=0;i<10;i++){ float rr=i%2?r*.45f:r, an=a-1.5708f+(float)i/10*TAU, nx=x+cosf(an)*rr, ny=y+sinf(an)*rr; if(i)glow_line(px,py,nx,ny,c); else{fx=nx;fy=ny;} px=nx;py=ny; } glow_line(px,py,fx,fy,c);
}

static float blackout_alpha(float x,float y){
  if(mode!=BLACKOUT) return 1.0f;
  float d = distf(x,y,ship.x,ship.y);
  const float inner = 82.0f, outer = 170.0f;
  if(d <= inner) return 1.0f;
  if(d >= outer) return 0.0f;
  float t = (d - inner) / (outer - inner);
  float eased = t * t * (3.0f - 2.0f * t);
  return 1.0f - eased;
}

static SDL_Color fade_color(SDL_Color c, float alpha){
  c.a = (Uint8)clampf(alpha * 255.0f, 0.0f, 255.0f);
  return c;
}

static void draw_game(void){
  SDL_SetRenderDrawColor(ren,0,4,5,255); SDL_RenderClear(ren);
  for(int x=0;x<W;x+=40){SDL_SetRenderDrawColor(ren,12,70,70,40); SDL_RenderDrawLine(ren,x,0,x,H);}
  for(int y=0;y<H;y+=40){SDL_SetRenderDrawColor(ren,12,70,70,40); SDL_RenderDrawLine(ren,0,y,W,y);}
  for(int i=0;i<MAX_STARS;i++){ int b=(int)((0.35f+sinf(stars[i].phase)*0.28f)*stars[i].bright*255); SDL_SetRenderDrawColor(ren,170,255,255,b); SDL_RenderDrawPointF(ren,stars[i].x,stars[i].y); }
  if(mode==BLACKOUT){ SDL_SetRenderDrawColor(ren,0,0,0,247); SDL_Rect r={0,0,W,H}; SDL_RenderFillRect(ren,&r); }
  for(int i=0;i<shape_count;i++){ float alpha=blackout_alpha(shapes[i].x,shapes[i].y); if(alpha>0.01f){ SDL_Color c=fade_color(shapes[i].color,alpha); if(shapes[i].solid) draw_star_shape(shapes[i].x,shapes[i].y,shapes[i].r,shapes[i].a,c); else draw_poly(shapes[i].x,shapes[i].y,shapes[i].r,shapes[i].a,shape_sides(shapes[i].type),c); } }
  for(int i=0;i<kite_count;i++){ float alpha=blackout_alpha(kites[i].x,kites[i].y); if(alpha>0.01f){ SDL_Color c=fade_color(kites[i].red?C_RED:C_WHITE,alpha); float a=atan2f(kites[i].vy,kites[i].vx), r=kites[i].r; glow_line(kites[i].x+cosf(a)*r,kites[i].y+sinf(a)*r,kites[i].x+cosf(a+2.25f)*r,kites[i].y+sinf(a+2.25f)*r,c); glow_line(kites[i].x+cosf(a+2.25f)*r,kites[i].y+sinf(a+2.25f)*r,kites[i].x-cosf(a)*r*.65f,kites[i].y-sinf(a)*r*.65f,c); glow_line(kites[i].x-cosf(a)*r*.65f,kites[i].y-sinf(a)*r*.65f,kites[i].x+cosf(a-2.25f)*r,kites[i].y+sinf(a-2.25f)*r,c); glow_line(kites[i].x+cosf(a-2.25f)*r,kites[i].y+sinf(a-2.25f)*r,kites[i].x+cosf(a)*r,kites[i].y+sinf(a)*r,c); } }
  for(int i=0;i<saucer_count;i++){ float alpha=blackout_alpha(saucers[i].x,saucers[i].y); if(alpha>0.01f){ SDL_Color c=fade_color(saucers[i].small?C_YELLOW:C_RED,alpha); glow_line(saucers[i].x-saucers[i].r,saucers[i].y,saucers[i].x+saucers[i].r,saucers[i].y,c); glow_line(saucers[i].x-saucers[i].r*.55f,saucers[i].y,saucers[i].x-saucers[i].r*.2f,saucers[i].y-saucers[i].r*.45f,c); glow_line(saucers[i].x-saucers[i].r*.2f,saucers[i].y-saucers[i].r*.45f,saucers[i].x+saucers[i].r*.2f,saucers[i].y-saucers[i].r*.45f,c); glow_line(saucers[i].x+saucers[i].r*.2f,saucers[i].y-saucers[i].r*.45f,saucers[i].x+saucers[i].r*.55f,saucers[i].y,c); } }
  setc(C_YELLOW,255); for(int i=0;i<bullet_count;i++) SDL_RenderDrawPointF(ren,bullets[i].x,bullets[i].y);
  setc(C_RED,255); for(int i=0;i<enemy_bullet_count;i++) SDL_RenderDrawPointF(ren,enemy_bullets[i].x,enemy_bullets[i].y);
  for(int i=0;i<particle_count;i++){ setc(particles[i].color,(int)(particles[i].life*255)); SDL_RenderDrawPointF(ren,particles[i].x,particles[i].y); }
  if(!(ship.inv>0 && ((int)(SDL_GetTicks()/80)%2)==0)){ setc(C_CYAN,255); float a=ship.a; linef(ship.x+cosf(a)*14,ship.y+sinf(a)*14,ship.x+cosf(a+2.55f)*12,ship.y+sinf(a+2.55f)*12); linef(ship.x+cosf(a)*14,ship.y+sinf(a)*14,ship.x+cosf(a-2.55f)*12,ship.y+sinf(a-2.55f)*12); linef(ship.x+cosf(a+2.55f)*12,ship.y+sinf(a+2.55f)*12,ship.x-cosf(a)*5,ship.y-sinf(a)*5); linef(ship.x-cosf(a)*5,ship.y-sinf(a)*5,ship.x+cosf(a-2.55f)*12,ship.y+sinf(a-2.55f)*12); if(ship.shield>0) draw_poly(ship.x,ship.y,24,SDL_GetTicks()/150.0f,24,C_YELLOW); }
  char buf[96]; snprintf(buf,sizeof(buf),"SCORE %d",score); text(buf,8,8,2,C_CYAN); snprintf(buf,sizeof(buf),"LEVEL %d",display_level); text(buf,150,8,2,C_CYAN); snprintf(buf,sizeof(buf),"LIVES %d",lives<0?0:lives); text(buf,285,8,2,C_CYAN); snprintf(buf,sizeof(buf),"BEST %d",highs[0].score); text(buf,480,8,2,C_CYAN);
  snprintf(buf,sizeof(buf),"%d SHAPES  KITES %d  NEXT %d",shape_count,kite_count,(int)ceilf(kite_timer)); text_center(buf,H-24,2,C_YELLOW);
  if(mode==BONUS_INTRO) text_center("BONUS LEVEL",170,5,C_YELLOW);
  if(mode==BONUS && special_timer<=5){ snprintf(buf,sizeof(buf),"%d",(int)ceilf(special_timer)); text_center(buf,160,7,C_RED); }
  if(mode==BONUS_END){ snprintf(buf,sizeof(buf),"BONUS SCORE %d",bonus_score); text_center(buf,210,3,C_YELLOW); }
  if(mode==KITE_LEVEL){ snprintf(buf,sizeof(buf),"SURVIVE THE KITES %d",(int)ceilf(special_timer)); text_center(buf,48,2,C_RED); }
  if(mode==KITE_END){ snprintf(buf,sizeof(buf),"KITE BONUS %d",kite_bonus); text_center(buf,210,3,C_YELLOW); }
}

static void draw_menu(void){
  draw_game();
  SDL_SetRenderDrawColor(ren,0,0,0,170); SDL_Rect r={0,0,W,H}; SDL_RenderFillRect(ren,&r);
  if(logo_tex){
    SDL_SetTextureAlphaMod(logo_tex, 238);
    SDL_Rect dst={170,42,300,225};
    SDL_RenderCopy(ren, logo_tex, NULL, &dst);
  } else {
    text_center("VECTOR VOID",100,7,C_CYAN);
  }
  char buf[96]; snprintf(buf,sizeof(buf),"HIGH SCORE %d",highs[0].score); text_center(buf,40,3,C_CYAN);
  const char *d=difficulty==EASY?"EASY":(difficulty==MED?"MED":"HARD");
  snprintf(buf,sizeof(buf),"< %s >",d); text_center(buf,245,3,C_YELLOW);
  text_center("START OR SPACE START",300,2,C_WHITE);
  text_center("SELECT CHANGES LEVEL",326,2,C_CYAN);
  text_center("B FIRE  A THRUST  Y SHIELD  X HYPER",352,2,C_CYAN);
  snprintf(buf,sizeof(buf),"1 %s %d   2 %s %d   3 %s %d",highs[0].name,highs[0].score,highs[1].name,highs[1].score,highs[2].name,highs[2].score); text_center(buf,440,2,C_CYAN);
}

static void draw_over(void){
  draw_game(); SDL_SetRenderDrawColor(ren,0,0,0,190); SDL_Rect r={0,0,W,H}; SDL_RenderFillRect(ren,&r);
  char buf[96]; text_center("GAME OVER",145,7,C_CYAN); snprintf(buf,sizeof(buf),"FINAL SCORE %d",score); text_center(buf,235,3,C_YELLOW);
  if(entry_pos>=0){ snprintf(buf,sizeof(buf),"NAME %s___",entry_name); buf[5+strlen(entry_name)+3]=0; text_center(buf,285,3,C_WHITE); text_center("A SAVES  B DELETES",330,2,C_CYAN); }
  else text_center("A RETURNS TO MENU",300,2,C_WHITE);
}

static void submit_score(void){
  if(entry_pos<0) return;
  while((int)strlen(entry_name)<3) strcat(entry_name,"A");
  highs[2]=(HighScore){"AAA",score}; strncpy(highs[2].name,entry_name,3); highs[2].name[3]=0;
  for(int i=0;i<3;i++) for(int j=i+1;j<3;j++) if(highs[j].score>highs[i].score){HighScore t=highs[i];highs[i]=highs[j];highs[j]=t;}
  save_scores(); entry_pos=-1;
}

static void handle_event(SDL_Event *e, bool *running){
  if(e->type==SDL_QUIT) *running=false;
  if(e->type==SDL_KEYDOWN && !e->key.repeat){
    SDL_Keycode k=e->key.keysym.sym;
    if(k==SDLK_ESCAPE){ mode=MENU; return; }
    if(k==SDLK_h){ highs[0]=(HighScore){"GIZ",36730}; highs[1]=(HighScore){"GIZ",35110}; highs[2]=(HighScore){"GIX",31380}; save_scores(); }
    if(k==SDLK_c){ start_game(10); return; }
    if(mode==MENU){ if(k==SDLK_SPACE||k==SDLK_RETURN) start_game(0); if(k==SDLK_LEFT||k==SDLK_RIGHT) difficulty=(difficulty+1)%3; }
    else if(mode==GAME_OVER){ if(entry_pos>=0){ if(k==SDLK_BACKSPACE && strlen(entry_name)>0) entry_name[strlen(entry_name)-1]=0; else if(k==SDLK_RETURN||k==SDLK_SPACE) submit_score(); else if(((k>='a'&&k<='z')||(k>='0'&&k<='9')) && strlen(entry_name)<3){ int n=strlen(entry_name); entry_name[n]=(char)((k>='a'&&k<='z')?k-32:k); entry_name[n+1]=0; } } else if(k==SDLK_SPACE||k==SDLK_RETURN) mode=MENU; }
    else { if(k==SDLK_SPACE) fire(); else if(k==SDLK_x) shield(); else if(k==SDLK_DOWN||k==SDLK_RCTRL) hyperspace(); else if(k==SDLK_p) paused=!paused; else if(k==SDLK_e) mode=MENU; }
  }
  if(e->type==SDL_JOYBUTTONDOWN){
    if(controller) return;
    int b=e->jbutton.button;
    if(mode==MENU){ if(is_start_button(b)) start_game(0); else if(is_select_button(b)) difficulty=(difficulty+1)%3; }
    else if(mode==GAME_OVER){ if(entry_pos>=0){ if(is_fire_button(b)) submit_score(); else if(is_thrust_button(b) && strlen(entry_name)>0) entry_name[strlen(entry_name)-1]=0; } else if(is_fire_button(b)||is_start_button(b)) mode=MENU; }
    else { if(is_fire_button(b)) fire(); else if(is_shield_button(b)) shield(); else if(is_hyper_button(b)) hyperspace(); else if(is_start_button(b)) paused=!paused; }
  }
  if(e->type==SDL_CONTROLLERBUTTONDOWN){
    SDL_GameControllerButton b=(SDL_GameControllerButton)e->cbutton.button;
    if(mode==MENU){
      if(b==SDL_CONTROLLER_BUTTON_START) start_game(0);
      else if(b==SDL_CONTROLLER_BUTTON_BACK) difficulty=(difficulty+1)%3;
    } else if(mode==GAME_OVER){
      if(entry_pos>=0){
        if(b==SDL_CONTROLLER_BUTTON_B) submit_score();
        else if(b==SDL_CONTROLLER_BUTTON_A && strlen(entry_name)>0) entry_name[strlen(entry_name)-1]=0;
      } else if(b==SDL_CONTROLLER_BUTTON_B || b==SDL_CONTROLLER_BUTTON_START) {
        mode=MENU;
      }
    } else {
      if(b==SDL_CONTROLLER_BUTTON_B) fire();
      else if(b==SDL_CONTROLLER_BUTTON_Y) shield();
      else if(b==SDL_CONTROLLER_BUTTON_X) hyperspace();
      else if(b==SDL_CONTROLLER_BUTTON_START) paused=!paused;
    }
  }
}

int main(int argc, char **argv){
  (void)argc; (void)argv; srand((unsigned)time(NULL));
  if(SDL_Init(SDL_INIT_VIDEO|SDL_INIT_AUDIO|SDL_INIT_JOYSTICK|SDL_INIT_GAMECONTROLLER)!=0) return 1;
  win=SDL_CreateWindow("Vector Void", SDL_WINDOWPOS_CENTERED, SDL_WINDOWPOS_CENTERED, W, H, SDL_WINDOW_FULLSCREEN_DESKTOP);
  ren=SDL_CreateRenderer(win,-1,SDL_RENDERER_ACCELERATED|SDL_RENDERER_PRESENTVSYNC);
  SDL_RenderSetLogicalSize(ren,W,H);
  SDL_SetRenderDrawBlendMode(ren, SDL_BLENDMODE_BLEND);
  IMG_Init(IMG_INIT_PNG);
  if(Mix_OpenAudio(48000, MIX_DEFAULT_FORMAT, 2, 1024) == 0){
    Mix_AllocateChannels(16);
  } else {
    SDL_AudioSpec want={0}, got={0}; want.freq=48000; want.format=AUDIO_F32SYS; want.channels=1; want.samples=1024;
    audio_dev=SDL_OpenAudioDevice(NULL,0,&want,&got,0); if(audio_dev) SDL_PauseAudioDevice(audio_dev,0);
  }
  load_assets();
  SDL_JoystickEventState(SDL_ENABLE);
  SDL_GameControllerEventState(SDL_ENABLE);
  if(SDL_NumJoysticks()>0){
    if(SDL_IsGameController(0)){
      controller = SDL_GameControllerOpen(0);
      if(controller) joy = SDL_GameControllerGetJoystick(controller);
    }
    if(!joy) joy = SDL_JoystickOpen(0);
  }
  load_scores(); build_stars(); ship=fresh_ship(true); start_game(0); mode=MENU;
  bool running=true; Uint32 last=SDL_GetTicks();
  while(running){
    SDL_Event e; while(SDL_PollEvent(&e)) handle_event(&e,&running);
    Uint32 now=SDL_GetTicks(); float dt=(now-last)/1000.0f; if(dt>0.033f)dt=0.033f; last=now;
    for(int i=0;i<MAX_STARS;i++) stars[i].phase += stars[i].twinkle*dt;
    if(!paused && mode!=MENU && mode!=GAME_OVER) update_game(dt);
    if(mode==MENU) draw_menu(); else if(mode==GAME_OVER) draw_over(); else draw_game();
    if(paused) text_center("PAUSED",210,6,C_YELLOW);
    SDL_RenderPresent(ren);
  }
  if(audio_dev) SDL_CloseAudioDevice(audio_dev);
  free_assets();
  Mix_CloseAudio();
  IMG_Quit();
  if(controller) SDL_GameControllerClose(controller);
  else if(joy) SDL_JoystickClose(joy);
  SDL_Quit();
  return 0;
}
