import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guards /api/debug/*.
 *
 * The debug endpoints were completely unauthenticated: anyone could read
 * provider/circuit/cache diagnostics and trigger POST /api/debug/ipo-sync
 * (a full provider sync + DB write) with no login.
 *
 * - Development (NODE_ENV != 'production'): open, so local debugging and the
 *   IPO page's Refresh button keep working without a login.
 * - Production: requires a valid JWT (any logged-in user). The frontend
 *   sends the stored token automatically when logged in; logged-out users
 *   get 401 on the manual sync and the IPO page falls back to cached data.
 */
@Injectable()
export class DebugGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    if (process.env.NODE_ENV !== 'production') {
      return true;
    }
    return super.canActivate(context);
  }
}
