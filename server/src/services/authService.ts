  return jwt.verify(token, config.jwt.refreshSecret) as JwtPayload & { type: string };
};
