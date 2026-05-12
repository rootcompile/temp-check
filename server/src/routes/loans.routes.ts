    }
    res.json(serializeLoan(loan));
  } catch (err) {
    next(err);
  }
});

export default router;
